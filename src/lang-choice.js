// The language of a visitor, for scripts that stand inside a page (scripts/uk.mjs and the sign-in page in index.js).
// Every flisk.si site shares one choice, the cookie `flisk_lang` (flisk-sh/.github ADR 0017). Order: that cookie, a choice
// kept on Learn before it (`learn:lang`), the first language of the browser that Learn has. A choice Learn has no pages
// for, such as German, is passed over and stays for the other sites.

/** An expression: true when this visitor reads Ukrainian. An older cookie of one site comes first, so the last one counts. */
export const WANTS_UK = `(()=>{const has=(l)=>l==='uk'||l==='en';let l=(document.cookie.match(/(?:^|;\\s*)flisk_lang=[a-z]{2}(?=;|$)/g)||[]).pop()?.slice(-2);if(!has(l))try{l=JSON.parse(localStorage.getItem('learn:lang'))}catch{}if(!has(l))l=(navigator.languages||[navigator.language]).map((t)=>String(t).slice(0,2).toLowerCase()).find(has);return l==='uk'})()`;

/** A statement for a click on a language, the only thing that writes the choice. It takes the place of an older one kept here. No double quotes: it stands in an attribute. */
export const keepLanguage = (lang) => `{const s=/(^|\\.)flisk\\.si$/.test(location.hostname);if(s)document.cookie='flisk_lang=; Path=/; Max-Age=0';document.cookie='flisk_lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax'+(s?'; Domain=.flisk.si':'')+(location.protocol==='https:'?'; Secure':'');try{localStorage.removeItem('learn:lang')}catch{}}`;
