# 0025. The language of a certificate

Status: Accepted (2026-12-25, by the owner). Changes part 7 of [0022](0022-a-certificate-for-a-working-app.md): the print, the picture for a post and the badge can be in English or Ukrainian.

## In short

- The learner chooses **English** or **Українська** beside the certificate, and sees it change at once.
- It is one certificate: the same code, date, name and QR code. Only the words around them differ.
- Its public page exists in both languages, with a link from one to the other.

## Context

Somebody with a Ukrainian employer wants a Ukrainian paper. The same person may send an English one abroad the next day. The language of the site does not answer this: many people read in Ukrainian and apply in English.

## Decision

1. **A choice of its own**, next to the preview. It starts with the language of the page and is kept in the browser (`learn:certlang`). The server does not know it, because nothing about the certificate depends on it.
2. **Both can be printed and downloaded**, as often as wanted. The Ukrainian picture has `-uk` in its file name.
3. **The QR code always opens the English address**, `badges.flisk.si/learn/<code>/`, so a printed certificate has one address. That page links to `badges.flisk.si/learn/<code>/uk/`.
4. **The name is printed as the learner typed it.** Learn never writes it in other letters: only the person knows the right spelling, and a passport may have another one.
5. **LinkedIn gets the English title.** The fields of its form are searched by recruiters, and the credential has one name there.
6. **The words say the same.** "Checked automatically on the live app. The work was not supervised." is there in both.

## Considered options

| Option | Why not |
| --- | --- |
| The certificate follows the language of the site | It is wrong for whoever reads in Ukrainian and applies in English. |
| Both languages on one sheet | Twice the text makes neither easy to read. |
| Store the language with the certificate | One more thing to store, publish and explain, for a choice that can differ each time. |

## Consequences

- The drawing in `web/certificate-art.js` has the words of both languages, and flisk-sh/badges has a copy of that file. A change of the wording is made in both languages at once.
- The font files for Cyrillic letters are now used by more pictures. They were there already, for names.
