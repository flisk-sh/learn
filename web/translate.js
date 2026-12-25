// English in, another language out (docs/adr/0023). English is the source text everywhere; content/uk/*.yaml holds the Ukrainian for each
// text. Pure: the build (scripts/uk.mjs) and the browser (web/uk.js) use the same rules.
//   'Open the PDF': 'Відкрити PDF'                          the whole text
//   'Lab: {}': 'Лаба: {0}'                                  {} is any text. It is translated too, when it is known
//   '{n} lessons': '{0} {0:урок|уроки|уроків}'              {n} is a number, and {0:one|few|many} is the word that goes with it
// "a · b" is looked up part by part when the whole is not known.
const escaped = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const plural = (n, [one, few, many]) => {
  const ten = n % 10, hundred = n % 100;
  if (ten === 1 && hundred !== 11) return one;
  return ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14) ? few : many;
};

/** A function that gives the translation of one text, or undefined when there is none. Spaces around the text stay. */
export function translator(words) {
  const whole = new Map(), patterns = [];
  for (const [from, to] of Object.entries(words)) {
    if (!/\{n?\}/.test(from)) { whole.set(from, to); continue; }
    const parts = from.split(/(\{n?\})/);
    patterns.push({ to, size: from.replace(/\{n?\}/g, '').length, is: new RegExp(`^${parts.map((p) => (p === '{}' ? '([\\s\\S]+?)' : p === '{n}' ? '(\\d+)' : escaped(p))).join('')}$`) });
  }
  patterns.sort((a, b) => b.size - a.size); // the pattern that says the most is tried first
  const find = (text) => {
    if (whole.has(text)) return whole.get(text);
    for (const { is, to } of patterns) {
      const got = is.exec(text);
      if (got) return to.replace(/\{(\d)(?::([^}]*))?\}/g, (_, i, forms) => (forms ? plural(Number(got[Number(i) + 1]), forms.split('|')) : find(got[Number(i) + 1]) ?? got[Number(i) + 1]));
    }
    // Two sentences that are known one by one.
    for (let i = text.indexOf('. '); i > 0; i = text.indexOf('. ', i + 1)) {
      const one = whole.get(text.slice(0, i + 1)), rest = one && find(text.slice(i + 2));
      if (rest) return `${one} ${rest}`;
    }
    if (!text.includes(' · ')) return undefined;
    const parts = text.split(' · '), known = parts.map(find);
    return known.some((p) => p !== undefined) ? parts.map((p, i) => known[i] ?? p).join(' · ') : undefined;
  };
  return (text) => {
    const [, before, middle, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
    const to = middle && find(middle.replace(/\s+/g, ' '));
    return to === undefined || to === '' ? undefined : before + to + after;
  };
}

/** Is there a word in Latin letters? A text can be half done: an English sentence with a Ukrainian date or name in it. */
export const hasLatin = (text) => /[A-Za-z]{2}/.test(text);
/** What a person reads that is not between two tags. */
export const ATTRIBUTES = ['aria-label', 'title', 'alt', 'placeholder'];
/** Code, what a person typed, and names are never translated. */
export const LEAVE = 'pre,code,textarea,script,style,svg,[translate=no]';
