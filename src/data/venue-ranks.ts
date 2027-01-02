// 掲載先の格付けの一覧．業績管理システムから取り込んだ論文には格付けが付いてこないので，
// 掲載先の名前から，ここに書いた値を当てる．
//
// match   … 掲載先の名前に，この文字列が入っていれば当たり（大文字小文字は区別しない）
// rank    … 国際会議のCOREランク（A* / A / B / C）
// quartile… 論文誌の四分位（Q1〜Q4）
// top     … 分野内で上位何%か（「Top 10%」と出る）
// marks   … そのほか書いておきたいこと
//
// 上から順に見て，最初に当たったものを使う．略称と正式名の両方を書いておくとよい．
// publications.bib に直接書いた値のほうが，ここより優先される．
type VenueRank = {
  match: string;
  rank?: 'A*' | 'A' | 'B' | 'C';
  quartile?: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  top?: string;
  marks?: string[];
};

export const venueRanks: VenueRank[] = [
  { match: 'TOSEM', quartile: 'Q1', top: '10%' },
  { match: 'Transactions on Software Engineering and Methodology', quartile: 'Q1', top: '10%' },
  { match: 'IEEE Transactions on Software Engineering', quartile: 'Q1', top: '10%' },
  { match: 'Empirical Software Engineering', quartile: 'Q1' },
  { match: 'Journal of Systems and Software', quartile: 'Q1' },
  { match: 'Information and Software Technology', quartile: 'Q1' },
  { match: 'International Conference on Software Engineering', rank: 'A*' },
  { match: 'ICSE', rank: 'A*' },
  { match: 'Foundations of Software Engineering', rank: 'A*' },
  { match: 'Automated Software Engineering', rank: 'A*' },
  { match: 'Mining Software Repositories', rank: 'A' },
  { match: 'MSR', rank: 'A' },
  { match: 'Empirical Software Engineering and Measurement', rank: 'A' },
  { match: 'ESEM', rank: 'A' },
  { match: 'Evaluation and Assessment in Software Engineering', rank: 'A' },
  { match: 'EASE', rank: 'A' },
  { match: 'Software Maintenance and Evolution', rank: 'A' },
  { match: 'ICSME', rank: 'A' },
  { match: 'Software Analysis, Evolution and Reengineering', rank: 'A' },
  { match: 'SANER', rank: 'A' },
];

// 掲載先の名前から，当てはまる格付けを探す
export function rankOfVenue(venue: string) {
  if (!venue) return undefined;
  const v = venue.toLowerCase();
  return venueRanks.find((r) => v.includes(r.match.toLowerCase()));
}
