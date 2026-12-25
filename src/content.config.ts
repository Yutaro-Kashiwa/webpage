import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineCollection } from 'astro:content';
import type { Loader } from 'astro/loaders';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parseAuthors, parseBibtex } from './lib/bibtex';

// ニュース：src/content/news/ にMarkdownを1つ足すと1件増える
const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string().optional(),
    date: z.coerce.date(),
    tag: z.enum(['お知らせ', '発表', '受賞', 'イベント']).default('お知らせ'),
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
      role: z.enum(['faculty', 'staff', 'doctor', 'master', 'bachelor', 'alumni']),
      title: z.string(),
      // 英語の肩書き（省略すると role から「Ph.D. student」などを出す）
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

// 業績の種別（タグ）．BibTeXの種類から決める：
//   @article → journal（論文誌），@inproceedings → full（国際会議フルペーパー），それ以外 → other（その他）
// ショートペーパーなど，これと違うときは，BibTeXに category = {short} のように書く．
const categories = ['journal', 'full', 'short', 'other'] as const;
function categoryOf(type: string, explicit: string | undefined) {
  const given = explicit?.trim().toLowerCase();
  if (given) return given; // 値が正しいかは，下の schema が確かめる
  if (type === 'article') return 'journal';
  if (type === 'inproceedings' || type === 'conference') return 'full';
  return 'other';
}

// 業績：src/data/publications.bib をそのまま読む
const bibPath = './src/data/publications.bib';
const bibtexLoader: Loader = {
  name: 'bibtex',
  load: async ({ store, parseData, config, watcher }) => {
    const path = fileURLToPath(new URL(bibPath, config.root));
    const sync = async () => {
      store.clear();
      for (const entry of parseBibtex(await readFile(path, 'utf8'))) {
        const f = entry.fields;
        const data = await parseData({
          id: entry.key,
          data: {
            kind: entry.type,
            category: categoryOf(entry.type, f.category),
            title: f.title,
            authors: parseAuthors(f.author ?? ''),
            venue: f.journal ?? f.booktitle ?? f.publisher ?? '',
            year: f.year,
            pages: f.pages,
            doi: f.doi,
            url: f.url,
            // keywords = {empirical, quality} のように，関係する研究テーマを書く
            themes: (f.keywords ?? '')
              .split(',')
              .map((k) => k.trim())
              .filter(Boolean),
          },
        });
        store.set({ id: entry.key, data });
      }
    };
    await sync();
    watcher?.add(path);
    watcher?.on('change', (changed) => {
      if (changed === path) void sync();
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
  }),
});

export const collections = { news, newsEn, research, researchEn, members, findings, publications };
