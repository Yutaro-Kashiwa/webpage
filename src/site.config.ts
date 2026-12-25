// サイト全体で使う基本情報．研究室名や連絡先はここだけ直せば全ページに反映される．
export const site = {
  name: 'ソフトウェア工学研究室',
  nameEn: 'Software Engineering Laboratory',
  affiliation: '○○大学 大学院 ○○研究科',
  description:
    'ソフトウェアが長く使われ続けるための技術を研究しています．開発履歴の分析，コードレビューやテストの支援，AIを使った開発支援に取り組みます．',
  email: 'contact@example.ac.jp',
  address: '〒000-0000 ○○県○○市○○ 0000-0 ○○棟 0階',
  github: 'https://github.com/',
  // 仮の内容が入っている間はtrue．本物の内容に差し替えたらfalseにする．
  isSample: true,
};

export const nav = [
  { href: '/#research', label: '研究' },
  { href: '/#members', label: 'メンバー' },
  { href: '/#publications', label: '業績' },
  { href: '/#news', label: 'ニュース' },
  { href: '/#join', label: '進学・見学' },
];
