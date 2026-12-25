import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import { type Lang, pick, ui } from '../i18n';

const roleOrder = ['faculty', 'staff', 'doctor', 'master', 'bachelor', 'alumni'];

export async function getNews() {
  const all = await getCollection('news');
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getResearch() {
  const all = await getCollection('research');
  return all.sort((a, b) => a.data.order - b.data.order);
}

export async function getMembers() {
  const all = await getCollection('members');
  return all.sort((a, b) => roleOrder.indexOf(a.data.role) - roleOrder.indexOf(b.data.role));
}

export async function getPublications() {
  const all = await getCollection('publications');
  // 年が未入力のものを先頭に置き，あとは新しい順
  return all.sort((a, b) => (b.data.year ?? 9999) - (a.data.year ?? 9999));
}

export async function getFindings() {
  const all = await getCollection('findings');
  return all.sort((a, b) => a.data.order - b.data.order);
}

// 英語名（例 Kosei Horikawa）が，著者名（Kosei Horikawa や K. Horikawa）に当たるか
export function isAuthor(nameEn: string | undefined, authors: string[]) {
  if (!nameEn) return false;
  const parts = nameEn.trim().split(/\s+/);
  const first = parts[0].toLowerCase();
  const last = parts[parts.length - 1].toLowerCase();
  return authors.some((a) => {
    const p = a.trim().split(/\s+/);
    const aFirst = p[0].toLowerCase().replace('.', '');
    const aLast = p[p.length - 1].toLowerCase();
    return aLast === last && (aFirst === first || (aFirst.length === 1 && first.startsWith(aFirst)));
  });
}

// 言語に合わせた，メンバーの表示内容
export function memberView(data: CollectionEntry<'members'>['data'], lang: Lang) {
  return {
    name: pick(lang, data.name, data.nameEn),
    // 名前の下に小さく出す，もう一方の言語の名前
    subName: lang === 'ja' ? data.nameEn : data.nameEn && data.nameEn !== data.name ? data.name : undefined,
    title: lang === 'ja' ? data.title : (data.titleEn ?? ui.en.roleOf[data.role]),
    interests: pick(lang, data.interests, data.interestsEn),
    bio: pick(lang, data.bio, data.bioEn),
  };
}

// 言語に合わせた，研究テーマの表示内容
export function researchView(data: CollectionEntry<'research'>['data'], lang: Lang) {
  return {
    title: pick(lang, data.title, data.titleEn),
    summary: pick(lang, data.summary, data.summaryEn),
    keywords: pick(lang, data.keywords, data.keywordsEn),
  };
}
