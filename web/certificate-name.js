// The name a person types for the certificate (docs/adr/0022, part 7). The server holds these rules (src/certificate.js), and the panel
// uses them to answer while the person types. A name that passes here passes goodName() in flisk-sh/badges too.
const MIN = 2, MAX = 60;

/** { name } as it is stored, or { error } to show. Empty text gives an empty name: then the certificate shows the GitHub login. */
export function certificateName(text) {
  if (typeof text !== 'string' || text.length > 1000) return { error: `Use ${MIN} to ${MAX} characters.` };
  // Only real spaces become one space. A line break or a tab is a control character, and those are refused below.
  const name = text.normalize('NFC').replace(/\p{Zs}+/gu, ' ').replace(/^ | $/g, '');
  if (!name) return { name };
  // The second pattern is about letters that nobody can see, such as U+3164.
  if (!/^[\p{L}\p{M} .'’-]+$/u.test(name) || /\p{Default_Ignorable_Code_Point}/u.test(name)) return { error: "Use only letters, spaces, and . ' ’ - in your name." };
  if (!/\p{L}/u.test(name)) return { error: 'A name needs a letter.' };
  // Many marks on one letter would run over the lines above and below. No language needs five.
  if (/^\p{M}|\p{Mn}{5}/u.test(name)) return { error: 'There are too many accents on one letter.' };
  const { length } = [...name];
  return length < MIN || length > MAX ? { error: `Use ${MIN} to ${MAX} characters.` } : { name };
}
