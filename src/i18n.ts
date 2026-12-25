// 日本語と英語の切り替え．
// - URL：日本語は /，英語は /en/ から始まる．
// - 画面の決まった文言は，下の ui に日本語と英語を並べて書く．
// - 内容（研究，メンバー，ニュースなど）の英語は，各データの …En という項目に書く．
//   英語が未入力の項目は，日本語がそのまま出る．

export const languages = { ja: '日本語', en: 'English' } as const;
export type Lang = keyof typeof languages;

export function getLang(param: string | undefined): Lang {
  return param === 'en' ? 'en' : 'ja';
}

// 各ページの getStaticPaths で使う：日本語版（接頭辞なし）と英語版（/en）
export const langParams = [{ lang: undefined }, { lang: 'en' }];

// 言語つきのパスを作る．href('en', '/members/') → '/en/members/'
export function href(lang: Lang, path: string) {
  return lang === 'ja' ? path : `/en${path}`;
}

// 英語があれば英語，なければ日本語
export function pick<T>(lang: Lang, ja: T, en: T | undefined): T {
  return lang === 'en' && en !== undefined && en !== '' ? en : ja;
}

export const ui = {
  ja: {
    skip: '本文へ移動',
    staging: 'ステージング環境です．公開前の内容が含まれます．',
    menu: 'メインメニュー',
    switchTo: 'English',
    switchLabel: 'Switch to English',
    nav: { research: '研究', findings: '成果', members: 'メンバー', publications: '業績', news: 'ニュース', join: '進学・見学' },
    top: 'トップ',
    close: '閉じてメインページに戻る',
    detail: '詳細ページ',
    sample: 'このサイトは試作です．連絡先と顔写真は仮のものです．',
    heroLead: 'AIは，人間と同じようにコードを書くのか．',
    heroCta: '研究内容を見る',
    heroCta2: '進学・見学を相談する',
    researchLead: 'ソフトウェア開発',
    researchText: 'AI for SE と呼ばれる分野で，3つの柱を立てて研究しています．',
    more: '詳しく見る',
    numbers: '成果の数字を見る',
    findingsLead: (n: string, title: string) =>
      `柱${n}「${title}」から．GitHubに残った開発履歴を調べて，分かってきたことです．`,
    findingsClose:
      '開発者を賢くするのではなく，開発の環境と道具を整える．相手がAIになっても，ソフトウェア工学のやるべきことは変わりません．',
    people: '名',
    roles: { faculty: '教員・職員', doctor: '博士後期課程', master: '博士前期課程', bachelor: '学部生', alumni: '卒業生' },
    roleOf: { faculty: '教員', staff: '職員', doctor: '博士後期課程', master: '博士前期課程', bachelor: '学部生', alumni: '卒業生' },
    membersHint: '写真にマウスを乗せるとプロフィールが出ます．クリックで個別ページに移ります．',
    membersAll: '全員の紹介を見る',
    students: '学生',
    recruit: '学生を募集しています',
    pubsAll: 'すべての業績を見る',
    newsAll: '過去のニュースを見る',
    joinLead: 'ソフトウェアの仕組みや開発に，強い興味がある人を歓迎します．',
    joinText:
      '出身分野は問いません．プログラミング，統計，英語は，入学してからの2年間で身につけます．入試は小論文と面接の比重が大きいので，まず研究室を見に来て，研究テーマを知ってください．',
    contact: '連絡先',
    place: '場所',
    palette: '配色を試す',
    hint: 'スクロールか ← → キーでめくれます',
    prevPage: '前のページ',
    nextPage: '次のページ',
    bioEmpty: 'プロフィールは準備中です．',
    popHint: 'クリックで個別ページへ',
    line: '研究の柱',
    results: '主な結果',
    themePapers: 'このテーマの論文',
    prevTheme: '前のテーマ',
    nextTheme: '次のテーマ',
    otherThemes: 'ほかの研究テーマ',
    next: '次へ',
    seeMembers: 'メンバーを見る',
    currentMembers: (n: number) => `現在${n}名`,
    count: (n: number) => `${n}名`,
    memberList: 'メンバー一覧',
    profile: 'プロフィール',
    papers: '論文',
    website: '個人のウェブサイト',
    prevMember: '前のメンバー',
    nextMember: '次のメンバー',
    otherMembers: 'ほかのメンバー',
    totalPapers: (n: number) => `全${n}件`,
    pending: '準備中',
    newsList: 'ニュース一覧',
    tags: { お知らせ: 'お知らせ', 発表: '発表', 受賞: '受賞', イベント: 'イベント' },
  },
  en: {
    skip: 'Skip to content',
    staging: 'This is the staging site. It may contain unpublished content.',
    menu: 'Main menu',
    switchTo: '日本語',
    switchLabel: '日本語に切り替える',
    nav: { research: 'Research', findings: 'Findings', members: 'Members', publications: 'Papers', news: 'News', join: 'Join us' },
    top: 'Top',
    close: 'Close and return to the main page',
    detail: 'Detail page',
    sample: 'This site is a draft. Contact details and portraits are placeholders.',
    heroLead: 'We study how AI agents build software, and how they differ from human developers.',
    heroCta: 'See our research',
    heroCta2: 'Ask about joining',
    researchLead: 'Software Engineering',
    researchText: 'We work in the field known as AI for SE, along three lines of research.',
    more: 'Read more',
    numbers: 'See the numbers',
    findingsLead: (n: string, title: string) =>
      `From research line ${n}, "${title}". What we have learned from development history on GitHub.`,
    findingsClose:
      'Software engineering has never tried to make developers smarter. It builds better environments and tools. The job is the same when the developer is an AI.',
    people: 'people',
    roles: { faculty: 'Faculty and staff', doctor: 'Ph.D. students', master: "Master's students", bachelor: 'Undergraduates', alumni: 'Alumni' },
    roleOf: { faculty: 'Faculty', staff: 'Staff', doctor: 'Ph.D. student', master: "Master's student", bachelor: 'Undergraduate', alumni: 'Alumni' },
    membersHint: 'Hover over a photo for a short profile. Click to open the member page.',
    membersAll: 'See all members',
    students: 'Students',
    recruit: 'We are recruiting students',
    pubsAll: 'See all papers',
    newsAll: 'See all news',
    joinLead: 'We welcome people with a strong interest in how software works and how it is built.',
    joinText:
      'Any academic background is fine. You will learn programming, statistics and English during the two years of the program. The entrance exam weighs the essay and the interview heavily, so visit the lab first and get to know our research themes.',
    contact: 'Contact',
    place: 'Location',
    palette: 'Try a palette',
    hint: 'Scroll or press ← → to turn pages',
    prevPage: 'Previous page',
    nextPage: 'Next page',
    bioEmpty: 'Profile coming soon.',
    popHint: 'Click to open the member page',
    line: 'Research line',
    results: 'Key results',
    themePapers: 'Papers on this theme',
    prevTheme: 'Previous theme',
    nextTheme: 'Next theme',
    otherThemes: 'Other research themes',
    next: 'Next',
    seeMembers: 'Meet the members',
    currentMembers: (n: number) => `${n} current members`,
    count: (n: number) => `${n}`,
    memberList: 'All members',
    profile: 'Profile',
    papers: 'Papers',
    website: 'Personal website',
    prevMember: 'Previous member',
    nextMember: 'Next member',
    otherMembers: 'Other members',
    totalPapers: (n: number) => `${n} papers`,
    pending: 'In press',
    newsList: 'All news',
    tags: { お知らせ: 'News', 発表: 'Talk', 受賞: 'Award', イベント: 'Event' },
  },
} as const;
