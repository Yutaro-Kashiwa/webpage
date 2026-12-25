// 依存を増やさないための最小限のBibTeXパーサ．
// @type{key, field = {value}, field = "value", field = 2026} の形を読む．

export interface BibEntry {
  type: string;
  key: string;
  fields: Record<string, string>;
}

export function parseBibtex(source: string): BibEntry[] {
  const entries: BibEntry[] = [];
  let i = 0;

  const skipSpace = () => {
    while (i < source.length && /[\s,]/.test(source[i])) i++;
  };

  // 入れ子の{}を数えながら値を読む
  const readBraced = (): string => {
    let depth = 0;
    let out = '';
    while (i < source.length) {
      const c = source[i++];
      if (c === '{') {
        if (depth++ > 0) out += c;
      } else if (c === '}') {
        if (--depth === 0) break;
        out += c;
      } else {
        out += c;
      }
    }
    return out;
  };

  const readQuoted = (): string => {
    i++; // 開きの "
    let out = '';
    while (i < source.length && source[i] !== '"') out += source[i++];
    i++; // 閉じの "
    return out;
  };

  while (i < source.length) {
    const at = source.indexOf('@', i);
    if (at === -1) break;
    i = at + 1;

    const head = /^(\w+)\s*\{\s*([^,\s]+)\s*,/.exec(source.slice(i));
    if (!head) continue;
    const type = head[1].toLowerCase();
    i += head[0].length;
    if (type === 'comment' || type === 'string' || type === 'preamble') continue;

    const fields: Record<string, string> = {};
    while (i < source.length) {
      skipSpace();
      if (source[i] === '}') {
        i++;
        break;
      }
      const name = /^([\w-]+)\s*=\s*/.exec(source.slice(i));
      if (!name) break;
      i += name[0].length;

      let value: string;
      if (source[i] === '{') value = readBraced();
      else if (source[i] === '"') value = readQuoted();
      else {
        const bare = /^[^,}\s]+/.exec(source.slice(i));
        value = bare ? bare[0] : '';
        i += value.length;
      }
      // 大文字保護用の{}と余分な空白を落とす
      fields[name[1].toLowerCase()] = value.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
    }
    entries.push({ type, key: head[2], fields });
  }
  return entries;
}

// "Yamada, Taro and Suzuki, Hanako" → ["Taro Yamada", "Hanako Suzuki"]
export function parseAuthors(raw: string): string[] {
  return raw
    .split(/\s+and\s+/i)
    .map((a) => {
      const [last, first] = a.split(',').map((s) => s.trim());
      return first ? `${first} ${last}` : last;
    })
    .filter(Boolean);
}
