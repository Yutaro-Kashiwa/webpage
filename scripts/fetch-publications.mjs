// NAIST業績管理システムから業績を取り込み，src/data/naist-publications.json に書き出す．
//
//   npm run fetch:publications
//
// 取りに行く先と絞り込みの条件は src/site.config.ts の publications で決める．
// 書き出したJSONは，src/data/publications.bib と合わせて業績一覧になる（src/content.config.ts）．
// 同じ論文が両方にあるときは，手で書いた .bib のほうを使う．
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const API = 'https://api-research.naist.jp/api/search';
const OUT = fileURLToPath(new URL('../src/data/naist-publications.json', import.meta.url));

// site.config.ts の publications の中身だけを読み取る．
// （このスクリプトのためだけにTypeScriptのビルド手順を増やしたくないので，素朴に取り出す）
const configSource = await readFile(new URL('../src/site.config.ts', import.meta.url), 'utf8');
const block = configSource.match(/publications:\s*\{([\s\S]*?)\n\s{2}\}/)?.[1] ?? '';
const pick = (key) => block.match(new RegExp(`${key}:\\s*'([^']*)'`))?.[1];
const chair = process.argv[2] ?? pick('chair');
const authorArg = process.argv[3];
const author = authorArg ?? pick('author') ?? '';

if (!chair) {
  console.error('講座名が分かりません．src/site.config.ts の publications.chair を設定してください．');
  process.exit(1);
}

// NAISTの区分を，このサイトの種別に対応づける．
// 表彰・受賞やマスコミ報道は業績一覧に出さない（ニュースで扱う）．
const CATEGORY = {
  学術論文誌: 'journal',
  国際会議等発表: 'full',
  '国内学会研究会・シンポジウム等発表': 'domestic',
  国内学会大会等発表: 'domestic',
  著書: 'other',
  '解説・総説': 'other',
  NAISTテクニカルレポート: 'other',
  その他: 'other',
};

const text = (v) => (typeof v === 'object' && v !== null ? (v['@value'] ?? '') : (v ?? '')).trim();

function toPages(item) {
  const from = text(item['prism:startingPage']);
  const to = text(item['prism:endingPage']);
  if (!from) return undefined;
  return to && to !== from ? `${from}--${to}` : from;
}

function toEntry(item) {
  const category = CATEGORY[text(item['dc:category'])];
  if (!category) return undefined; // 受賞など，業績一覧に出さないもの
  const title = text(item['dc:title']);
  if (!title) return undefined;
  const year = Number(text(item['dc:year']));
  return {
    // 業績管理システム側のIDをそのまま使う．取り込み直しても並びが変わらない．
    id: `naist-${text(item['dc:researchId'])}`,
    category,
    title,
    authors: (item['dc:creator'] ?? []).map((c) => c['@name'].trim()).filter(Boolean),
    // 会議名は sourceName に入っていたり sourceName2 に入っていたりする
    venue: text(item['prism:sourceName']) || text(item['prism:sourceName2']),
    year: Number.isFinite(year) ? year : undefined,
    pages: toPages(item),
    doi: text(item['prism:doi']) || undefined,
  };
}

const url = new URL(API);
url.searchParams.set('chair', chair);
url.searchParams.set('output', 'json');

console.log(`取得中: chair=${chair}${author ? ` / author=${author}` : ''}`);
const res = await fetch(url);
if (!res.ok) {
  console.error(`取得に失敗しました（HTTP ${res.status}）`);
  process.exit(1);
}
const json = await res.json();
const items = json.list_item?.items ?? [];
console.log(`講座の全件: ${items.length}件`);

// author を指定したときは，その名前が著者に「完全一致で」入っているものだけ残す．
// 部分一致にすると「Kashiwa」が「Kashiwazaki」にも当たってしまう．
const names = author
  ? author
      .split(',')
      .map((n) => n.trim())
      .filter(Boolean)
  : [];
const matched = names.length
  ? items.filter((i) => (i['dc:creator'] ?? []).some((c) => names.includes(c['@name'].trim())))
  : items;

const entries = matched.map(toEntry).filter(Boolean);
// 新しい順．年が同じものはIDの新しい順にして，取り込むたびに並びが変わらないようにする．
entries.sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || b.id.localeCompare(a.id));

await writeFile(OUT, `${JSON.stringify(entries, null, 2)}\n`, 'utf8');
console.log(`絞り込み後: ${matched.length}件 → 業績として書き出し: ${entries.length}件`);
console.log(`書き出し先: ${OUT}`);
