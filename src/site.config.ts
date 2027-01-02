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
  // アクセスのページに出す内容．room は仮の値なので，実際の部屋に直すこと．
  access: {
    room: { ja: '情報科学棟 A棟 3階', en: 'Information Science Building, Block A, 3F' },
    roomNote: {
      ja: 'エレベーターを降りて左に曲がり，突き当たりまで進んだところです．',
      en: 'Turn left as you leave the lift and go to the end of the corridor.',
    },
    // ページに埋め込むGoogleマップの検索語（鍵は要らない）
    mapQuery: { ja: '奈良先端科学技術大学院大学', en: 'Nara Institute of Science and Technology' },
    // バスの案内．降りるバス停はどの駅からでも同じ．
    bus: {
      ja: 'バスは奈良交通の「高山サイエンスタウン行き」です．「奈良先端科学技術大学院大学」で降りてください．',
      en: 'Take the Nara Kotsu bus bound for Takayama Science Town and get off at the stop named after the university.',
    },
    // 最寄り駅．bus / taxi は駅からの所要時間．
    stations: [
      {
        line: { ja: '近鉄けいはんな線', en: 'Kintetsu Keihanna line' },
        name: { ja: '学研北生駒', en: 'Gakken-kita-Ikoma' },
        busMin: 5,
        bus: { ja: '約5分', en: 'approx. 5 min' },
        taxi: { ja: '約7分', en: 'approx. 7 min' },
        nearest: true,
      },
      {
        line: { ja: '近鉄けいはんな線', en: 'Kintetsu Keihanna line' },
        name: { ja: '学研奈良登美ヶ丘', en: 'Gakken Nara-Tomigaoka' },
        busMin: 10,
        bus: { ja: '約10分', en: 'approx. 10 min' },
        taxi: { ja: '約7分', en: 'approx. 7 min' },
        nearest: false,
      },
      {
        line: { ja: '近鉄奈良線', en: 'Kintetsu Nara line' },
        name: { ja: '学園前', en: 'Gakuen-mae' },
        busMin: 25,
        bus: { ja: '約25分', en: 'approx. 25 min' },
        taxi: { ja: '約20分', en: 'approx. 20 min' },
        nearest: false,
      },
      {
        line: { ja: '近鉄京都線', en: 'Kintetsu Kyoto line' },
        name: { ja: '高の原', en: 'Takanohara' },
        busMin: 25,
        bus: { ja: '約25分', en: 'approx. 25 min' },
        taxi: { ja: '約20分', en: 'approx. 20 min' },
        nearest: false,
      },
    ],
    car: {
      ja: '第二阪奈道路「中町ランプ」から約5分です．来訪者用の駐車場があります．',
      en: 'About five minutes from the Nakamachi ramp of the Daini-Hanna road. Visitor parking is available.',
    },
  },
  // NAIST業績管理システムからの取り込み（npm run fetch:publications）．
  // 研究室が新しい講座名で登録されたら chair を直し，author を空にする．
  publications: {
    // 取得する講座名．api-research.naist.jp はこの名前でしか絞り込めない．
    chair: 'ソフトウェア設計学',
    // この名前が著者に入っているものだけ取り込む．カンマ区切りで複数．
    // 空にすると講座の全件を取り込む．
    author: 'Yutaro Kashiwa, 柏 祐太郎',
  },
  // 仮の内容が入っている間はtrue．本物の内容に差し替えたらfalseにする．
  isSample: true,
};

// メニューの並び．id はトップページの各ページ（#research など）と対応する．
// ここの並びが，そのままトップページの面の並びであり，画面下の目次の並びでもある．
// 面そのものの順番は src/pages/[...lang]/index.astro の <section> の並びで決まるので，
// 入れ替えるときは両方を同じ順にすること．
export const navIds = ['top', 'news', 'research', 'members', 'publications', 'join', 'faq', 'access'] as const;
