// サイト全体で使う基本情報．研究室名や連絡先はここだけ直せば全ページに反映される．
export const site = {
  name: 'ソフトウェア生成学研究室',
  nameEn: 'AEGIS Lab',
  // 略称のもとになった英語名．大文字で始まる語の頭文字が色つきで表示される．
  nameFull: 'Autonomous Engineering for Generating Intelligent Software',
  affiliation: '○○大学 大学院 ○○研究科',
  description:
    'AIエージェントによるソフトウェア開発を，大量の開発履歴から科学する研究室です．AIと人間の違いをデータで明らかにし，エージェントを改善する指針を作ります．',
  email: 'contact@example.ac.jp',
  address: '〒000-0000 ○○県○○市○○ 0000-0 ○○棟 0階',
  github: 'https://github.com/',
  // 仮の内容が入っている間はtrue．本物の内容に差し替えたらfalseにする．
  isSample: true,
};

export const nav = [
  { href: '/#research', label: '研究' },
  { href: '/#findings', label: '成果' },
  { href: '/#members', label: 'メンバー' },
  { href: '/#publications', label: '業績' },
  { href: '/#news', label: 'ニュース' },
  { href: '/#join', label: '進学・見学' },
];
