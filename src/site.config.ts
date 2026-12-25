// サイト全体で使う基本情報．研究室名や連絡先はここだけ直せば全ページに反映される．
// ja と en が並んでいる項目は，言語の切り替えで出し分けられる．
export const site = {
  // 略称（両方の言語で使う）
  short: 'AEGIS Lab',
  // 略称のもとになった英語名．大文字で始まる語の頭文字が色つきで表示される．
  nameFull: 'Autonomous Engineering for Generating Intelligent Software',
  name: { ja: 'ソフトウェア生成学研究室', en: 'AEGIS Lab' },
  // ヘッダーで略称の横に小さく出す文字
  tagline: { ja: 'ソフトウェア生成学研究室', en: 'NAIST' },
  affiliation: {
    ja: '奈良先端科学技術大学院大学 先端科学技術研究科 情報科学領域',
    en: 'Division of Information Science, Nara Institute of Science and Technology (NAIST)',
  },
  description: {
    ja: 'AIエージェントを使って，ソフトウェア開発を高速化する研究室です．エージェントを協調させる方法，AIが書いたコードの検証，AIによる開発の実態の分析に取り組みます．',
    en: 'Our lab works on making software development faster with AI agents. We study how to coordinate agents, how to verify the code that AI writes, and what happens in real projects that use agents.',
  },
  address: {
    ja: '〒630-0192 奈良県生駒市高山町8916-5',
    en: '8916-5 Takayama-cho, Ikoma, Nara 630-0192, Japan',
  },
  email: 'contact@example.ac.jp',
  github: 'https://github.com/',
  // 仮の内容が入っている間はtrue．本物の内容に差し替えたらfalseにする．
  isSample: true,
};

// メニューの並び．id はトップページの各ページ（#research など）と対応する．
export const navIds = ['research', 'findings', 'members', 'publications', 'news', 'join'] as const;
