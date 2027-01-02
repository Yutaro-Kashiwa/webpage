import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineCollection } from 'astro:content';
import type { Loader } from 'astro/loaders';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { rankOfVenue } from './data/venue-ranks';
import { parseAuthors, parseBibtex } from './lib/bibtex';

// ニュース：src/content/news/ にMarkdownを1つ足すと1件増える
const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      titleEn: z.string().optional(),
      date: z.coerce.date(),
      tag: z.enum(['お知らせ', '発表', '受賞', 'イベント']).default('お知らせ'),
      // 写真．src/assets/news/ に置き，このファイルからの相対パスで書く（例 ../../assets/news/esem.jpg）．
      // 省略すると，種別の色だけのタイルが出る．
      photo: image().optional(),
      // 写真の入れ方．cover は枠いっぱいに切り抜く（普通の写真向き），
      // contain は切らずに全体を入れる（ロゴやバナー向き）．
      photoFit: z.enum(['cover', 'contain']).default('cover'),
      // 写真の説明（読み上げ用）．省略すると見出しを使う．
      photoAlt: z.string().optional(),
    }),
});

// ニュース本文の英語版：src/content/news-en/ に，日本語版と同じファイル名で置く（なければ日本語が出る）
const newsEn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news-en' }),
});

// 研究テーマ：src/content/research/ にMarkdownを1つ足すと1件増える
const research = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/research' }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string().optional(),
    summary: z.string(),
    summaryEn: z.string().optional(),
    keywords: z.array(z.string()).default([]),
    keywordsEn: z.array(z.string()).optional(),
    order: z.number().default(99),
  }),
});

// 研究テーマ本文の英語版：src/content/research-en/ に，日本語版と同じファイル名で置く
const researchEn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/research-en' }),
});

// メンバー：src/data/members.yaml に1人分を足す
const members = defineCollection({
  loader: file('./src/data/members.yaml'),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      nameEn: z.string().optional(),
      // 教員は職位で分ける．特任（特任助教など）は appointed: true を足す．
      role: z.enum(['professor', 'associate', 'assistant', 'postdoc', 'staff', 'doctor', 'master', 'bachelor', 'alumni']),
      // 特任かどうか．true にすると肩書きが「特任助教」「Specially Appointed Assistant Professor」になる．
      appointed: z.boolean().default(false),
      // 肩書き．省略すると role と appointed から決まる（「准教授」「博士前期課程」など）．
      title: z.string().optional(),
      // 英語の肩書き（省略すると role と appointed から決まる）
      titleEn: z.string().optional(),
      // 顔写真．members.yaml から見た相対パスで書く（例 ../assets/members/yamada.jpg）．
      // 縦長（4:5）で，顔が中央やや上に来る写真が合う．省略すると頭文字のアイコンになる．
      photo: image().optional(),
      // 写真がないときにアイコンに出す1文字（省略すると名前の1文字目）
      initial: z.string().max(2).optional(),
      interests: z.array(z.string()).default([]),
      interestsEn: z.array(z.string()).optional(),
      // 短いプロフィール（2〜3文）
      bio: z.string().optional(),
      bioEn: z.string().optional(),
      // 個人のウェブサイトなど
      url: z.url().optional(),
    }),
});

// 研究成果の数字：src/data/findings.yaml に1件足す
const findings = defineCollection({
  loader: file('./src/data/findings.yaml'),
  schema: z.object({
    value: z.string(),
    valueEn: z.string().optional(),
    label: z.string(),
    labelEn: z.string().optional(),
    source: z.string(),
    order: z.number().default(99),
    // どの研究テーマの成果か（src/content/research/ のファイル名）
    theme: z.string().optional(),
  }),
});

// 進学・見学のQ&A：src/data/faq.yaml に1件足す
const faq = defineCollection({
  loader: file('./src/data/faq.yaml'),
  schema: z.object({
    group: z.string(),
    groupEn: z.string().optional(),
    q: z.string(),
    qEn: z.string().optional(),
    a: z.string(),
    aEn: z.string().optional(),
    order: z.number().default(99),
  }),
});

// 業績の種別（タグ）．BibTeXの種類から決める：
//   @article → journal（論文誌），@inproceedings → full（国際会議フルペーパー），それ以外 → other（その他）
// ショートペーパーなど，これと違うときは，BibTeXに category = {short} のように書く．
const categories = ['journal', 'full', 'short', 'domestic', 'other'] as const;
function categoryOf(type: string, explicit: string | undefined) {
  const given = explicit?.trim().toLowerCase();
  if (given) return given; // 値が正しいかは，下の schema が確かめる
  if (type === 'article') return 'journal';
  if (type === 'inproceedings' || type === 'conference') return 'full';
  return 'other';
}

// top = {Top 10%} や top = {10} のような書き方のゆれを，「10%」にそろえる
function normalizeTop(value: string | undefined) {
  const v = value?.trim().replace(/^top\s*/i, '');
  if (!v) return undefined;
  return /%$/.test(v) ? v : `${v}%`;
}

// 同じ論文が二重に出ないよう，題名をそろえて見比べる
function titleKey(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]/g, '');
}

// 取り込んだ論文が，.bib に手で書いたものと同じかどうか．
// 副題の有無で題名が違うことがあるので，どちらかがもう一方の先頭と一致すれば同じとみなす．
function isSamePaper(key: string, doi: string | undefined, handTitles: string[], handDois: Set<string>) {
  if (doi && handDois.has(doi.trim().toLowerCase())) return true;
  return handTitles.some((h) => {
    const short = h.length < key.length ? h : key;
    const long = h.length < key.length ? key : h;
    return short.length >= 20 && long.startsWith(short);
  });
}

// 掲載先の名前から格付けを当てる．.bib に直接書いてあれば，そちらを優先する．
function withVenueRank(venue: string, own: { rank?: string; quartile?: string; top?: string; marks: string[] }) {
  const found = rankOfVenue(venue);
  return {
    rank: own.rank ?? found?.rank,
    quartile: own.quartile ?? found?.quartile,
    top: own.top ?? normalizeTop(found?.top),
    marks: own.marks.length ? own.marks : [...(found?.marks ?? [])],
  };
}

// 業績：src/data/publications.bib（手で書くもの）と
// src/data/naist-publications.json（NAIST業績管理システムから取り込んだもの）を合わせて読む．
// 同じ題名のものが両方にあるときは，手で書いたほうを使う．
const bibPath = './src/data/publications.bib';
const naistPath = './src/data/naist-publications.json';
const bibtexLoader: Loader = {
  name: 'bibtex',
  load: async ({ store, parseData, config, watcher }) => {
    const path = fileURLToPath(new URL(bibPath, config.root));
    const naist = fileURLToPath(new URL(naistPath, config.root));
    const sync = async () => {
      store.clear();
      // .bib に手で書いた論文の題名とDOI．取り込んだぶんと突き合わせるのに使う．
      const byHand: string[] = [];
      const handDois = new Set<string>();
      const seen = new Set<string>();
      for (const entry of parseBibtex(await readFile(path, 'utf8'))) {
        const f = entry.fields;
        byHand.push(titleKey(f.title ?? ''));
        if (f.doi) handDois.add(f.doi.trim().toLowerCase());
        const venue = f.journal ?? f.booktitle ?? f.publisher ?? '';
        const ranks = withVenueRank(venue, {
          rank: f.rank?.trim().toUpperCase(),
          quartile: f.quartile?.trim().toUpperCase(),
          top: normalizeTop(f.top),
          marks: (f.marks ?? '')
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean),
        });
        const data = await parseData({
          id: entry.key,
          data: {
            kind: entry.type,
            category: categoryOf(entry.type, f.category),
            title: f.title,
            authors: parseAuthors(f.author ?? ''),
            venue,
            year: f.year,
            pages: f.pages,
            doi: f.doi,
            url: f.url,
            // keywords = {empirical, quality} のように，関係する研究テーマを書く
            themes: (f.keywords ?? '')
              .split(',')
              .map((k) => k.trim())
              .filter(Boolean),
            ...ranks,
          },
        });
        store.set({ id: entry.key, data });
      }

      // 取り込んだぶん．まだファイルが無いこともあるので，読めなければ何もしない．
      let imported: Record<string, unknown>[] = [];
      try {
        imported = JSON.parse(await readFile(naist, 'utf8'));
      } catch {
        imported = [];
      }
      for (const item of imported as {
        id: string;
        category: string;
        title: string;
        authors: string[];
        venue: string;
        year?: number;
        pages?: string;
        doi?: string;
      }[]) {
        // .bib に手で書いたものと同じ論文なら，そちらを使う．
        if (isSamePaper(titleKey(item.title), item.doi, byHand, handDois)) continue;
        // 取り込んだもの同士は，題名と掲載先の両方が同じときだけ重複とみなす
        // （同じ内容を別の研究会で発表した記録は，別の業績として残す）．
        const key = `${titleKey(item.title)}@${titleKey(item.venue)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const data = await parseData({
          id: item.id,
          data: {
            kind: 'naist',
            category: item.category,
            title: item.title,
            authors: item.authors,
            venue: item.venue,
            year: item.year,
            pages: item.pages,
            doi: item.doi,
            themes: [],
            ...withVenueRank(item.venue, { marks: [] }),
          },
        });
        store.set({ id: item.id, data });
      }
    };
    await sync();
    watcher?.add(path);
    watcher?.add(naist);
    watcher?.on('change', (changed) => {
      if (changed === path || changed === naist) void sync();
    });
  },
};

const publications = defineCollection({
  loader: bibtexLoader,
  schema: z.object({
    kind: z.string(),
    category: z.enum(categories),
    title: z.string(),
    authors: z.array(z.string()).min(1),
    venue: z.string().default(''),
    // 発行年が未定（プレプリントなど）のときは省略できる
    year: z.coerce.number().int().optional(),
    pages: z.string().optional(),
    doi: z.string().optional(),
    url: z.url().optional(),
    themes: z.array(z.string()).default([]),
    // 国際会議のCOREランク
    rank: z.enum(['A*', 'A', 'B', 'C']).optional(),
    // 論文誌の四分位
    quartile: z.enum(['Q1', 'Q2', 'Q3', 'Q4']).optional(),
    // 分野内の上位何%か（「10%」のような形）
    top: z.string().optional(),
    marks: z.array(z.string()).default([]),
  }),
});

export const collections = { news, newsEn, research, researchEn, members, findings, faq, publications };
