// Text helpers for sync-content.mjs. Written without patterns: each reads its input once.

/** The text without HTML comments and tags. A tag inside a tag goes first, then the one around it. A `<` nothing closes stays. */
export function untag(md) {
  let text = '', from = 0;
  for (let open = md.indexOf('<!--'); open >= 0; open = md.indexOf('<!--', from)) {
    const close = md.indexOf('-->', open + 4);
    if (close < 0) break;
    text += md.slice(from, open);
    from = close + 3;
  }
  text += md.slice(from);
  const out = [], opened = [];
  for (const char of text) {
    const at = char === '>' ? opened.at(-1) : undefined;
    if (at !== undefined && at < out.length - 1) {
      out.length = at;
      opened.pop();
      continue;
    }
    if (char === '<') opened.push(out.length);
    out.push(char);
  }
  return out.join('');
}

/** A heading without the #s that may close it. */
export function untrail(heading) {
  let end = heading.trimEnd().length;
  while (end > 1 && heading[end - 1] === '#') end -= 1;
  return heading.slice(0, end).trimEnd();
}
