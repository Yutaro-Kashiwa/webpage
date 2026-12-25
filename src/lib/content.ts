import { getCollection } from 'astro:content';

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
  return all.sort((a, b) => b.data.year - a.data.year);
}
