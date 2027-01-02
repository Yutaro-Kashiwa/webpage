import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import { type Lang, pick, ui } from '../i18n';

// 並び順．教員は職位の順に並べ，同じ職位なら特任でないほうを先に出す．
const roleOrder = ['professor', 'associate', 'assistant', 'postdoc', 'staff', 'doctor', 'master', 'bachelor', 'alumni'];

// 教員・職員としてまとめて扱う役職
export const facultyRoles = ['professor', 'associate', 'assistant', 'postdoc', 'staff'] as const;
export function isFaculty(role: string) {
  return (facultyRoles as readonly string[]).includes(role);
}

// role と appointed から肩書きを作る（「特任助教」「Specially Appointed Assistant Professor」）
export function roleTitle(role: keyof (typeof ui)['ja']['roleOf'], appointed: boolean, lang: Lang) {
  const base = ui[lang].roleOf[role];
  return appointed ? `${ui[lang].appointed}${base}` : base;
}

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
  return all.sort(
    (a, b) =>
      roleOrder.indexOf(a.data.role) - roleOrder.indexOf(b.data.role) ||
      Number(a.data.appointed) - Number(b.data.appointed),
  );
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

// Q&A：order の順に並べ，group ごとにまとめる．groupEn は，その group の最初の項目に書いておけばよい．
export async function getFaqGroups(lang: Lang) {
  const all = (await getCollection('faq')).sort((a, b) => a.data.order - b.data.order);
  const groups: { key: string; title: string; items: { id: string; q: string; a: string }[] }[] = [];
  for (const { id, data } of all) {
    let group = groups.find((g) => g.key === data.group);
    if (!group) {
      group = { key: data.group, title: data.group, items: [] };
      groups.push(group);
    }
    // 英語の見出しは，その group のどの項目に書いてあっても拾う（なければ日本語のまま）
    const title = lang === 'en' ? data.groupEn : data.group;
    if (title) group.title = title;
    group.items.push({ id, q: pick(lang, data.q, data.qEn), a: pick(lang, data.a, data.aEn) });
  }
  return groups;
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
    // 肩書きは，その言語のものが書いてあればそれ，なければ role と appointed から作る
    title: (lang === 'ja' ? data.title : data.titleEn) ?? roleTitle(data.role, data.appointed, lang),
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
