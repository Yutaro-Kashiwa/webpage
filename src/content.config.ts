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
    date: z.coerce.date(),
    tag: z.enum(['お知らせ', '発表', '受賞', 'イベント']).default('お知らせ'),
  }),
});

// 研究テーマ：src/content/research/ にMarkdownを1つ足すと1件増える
const research = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/research' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    keywords: z.array(z.string()).default([]),
    order: z.number().default(99),
  }),
});

// メンバー：src/data/members.yaml に1人分を足す
const members = defineCollection({
  loader: file('./src/data/members.yaml'),
  schema: z.object({
    name: z.string(),
    nameEn: z.string().optional(),
    initial: z.string().max(2).optional(),
    role: z.enum(['faculty', 'staff', 'doctor', 'master', 'bachelor', 'alumni']),
    title: z.string(),
    interests: z.array(z.string()).default([]),
    url: z.url().optional(),
  }),
});

// 研究成果の数字：src/data/findings.yaml に1件足す
const findings = defineCollection({
  loader: file('./src/data/findings.yaml'),
  schema: z.object({
    value: z.string(),
    label: z.string(),
    source: z.string(),
    order: z.number().default(99),
    // どの研究テーマの成果か（src/content/research/ のファイル名）
    theme: z.string().optional(),
  }),
});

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

export const collections = { news, research, members, findings, publications };
