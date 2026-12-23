# Privacy

What learn.flisk.si keeps, where it keeps it, and who it talks to. You can read every course and take the practice exam without signing in. The Flisk Foundations exam needs a sign-in, and its results are kept.

A person wrote this page. `test/privacy.test.js` fails when the code uses a cookie or a browser storage key that is not named here.

## In your browser

Your progress stays in this browser (`localStorage`). It is not sent to us, and clearing the site's data removes it.

| Key | What it holds |
| --- | --- |
| `learn:done` | The lab steps you passed |
| `learn:self` | The lab steps you marked as done yourself, on your own computer |
| `learn:read` | The lessons you finished |
| `learn:computer` | The id of the lab computer you have open |
| `learn:exam` | Your answers while an exam is open; removed when they are sent |
| `learn:back` | The page to return to after you sign in; removed when you are back |

Practice exam answers are graded in the page. They are not saved or sent, and they are gone when you close or reload it.

If you come from an old practice.flisk.si link, your finished steps travel in the part of the address after `#done=`. Browsers do not send that part to a server. The page saves the steps in `learn:done` and removes them from the address.

## Cookies

| Cookie | What it holds | How long |
| --- | --- | --- |
| `__Host-flisk_learn` | Your GitHub name and number, an end date and a signature. Scripts cannot read it. It keeps you signed in | 7 days |
| `learn_name` | Your GitHub name, so a page can show it. It gives no access | 7 days |
| `__Host-flisk_learn_state` | A random value that protects the sign-in | 10 minutes |

Signing out removes `__Host-flisk_learn` and `learn_name`. The Flisk bar at the top of the page sets its own cookies for all flisk.si sites: `flisk_theme`, `flisk_map`, `flisk_pins` and `flisk_recent` hold the look and the products you chose or opened there, for up to a year.

## The Flisk Foundations exam

When you take the exam, Learn keeps this on a server at Cloudflare, under your GitHub number:

| What | How long |
| --- | --- |
| Your GitHub name, the date, the version of the questions and your score for each area | Until you delete it |
| The questions of an exam that you have started, and their right answers | Until you send your answers, or until you delete your results |
| Which questions you have had, so that the next exam has others | Until you delete your results |
| The date of your last exam | Until you delete your results, but at least 3 days, because you can take one exam in 3 days |

It does not keep your answers. Only you can see your results. **Delete my results** on the [exam page](https://learn.flisk.si/exam/foundations) deletes them at once. Learn also counts how many exams were finished and passed, without names.

## What goes to a server

These things leave your browser:

- **Signing in.** login.flisk.si signs you in with GitHub and tells Learn your GitHub name and number. Learn does not talk to GitHub itself.
- **Labs.** Commands and files you run, open or save in a lab go through Learn to fleet.flisk.si with your GitHub name, and on to your computer there. A provider key you paste goes to Fleet, which keeps it; Learn does not. See [Fleet's privacy page](https://fleet.flisk.si/privacy).
- **Questions on the Ask page.** The question goes to Learn, and with matching passages from the Flisk docs to the model on inference.flisk.si. Do not put secrets in a question. To limit questions per visitor, Learn keeps a counter under your IP address for about a day.

## Other services a page loads

- flisk.si: the Flisk bar.
- flisk.sh and analytics.flisk.si: Flisk Analytics counts page views, link clicks and how far a page is scrolled. It sets no cookies; it keeps a random visit id in `sessionStorage` until you close the tab. Open any page with `#flisk-ignore` at the end of its address to stop being counted.

The typeface, Flisk Sans, loads from GitHub (raw.githubusercontent.com, with its stylesheet from flisk.si), so GitHub receives your IP address. Inter and Space Grotesk, the fonts of the Flisk bar, are served from this site. No page asks Google Fonts or cdnjs for anything.

## Contact

Questions, or a request to remove your data: open an issue at https://github.com/flisk-sh/learn/issues. Issues are public, so leave private details out.
