# Privacy

What learn.flisk.si keeps, where it keeps it, and who it talks to. You can read every course and take the practice exam without signing in. The Flisk Foundations exam and the course certificates need a sign-in, and their results are kept.

A person wrote this page. `test/privacy.test.js` fails when the code uses a cookie or a browser storage key that is not named here.

## In your browser

Your progress stays in this browser (`localStorage`). It is not sent to us, and clearing the site's data removes it.

| Key | What it holds |
| --- | --- |
| `learn:done` | The lab steps you passed |
| `learn:self` | The lab steps you marked as done yourself, on your own computer |
| `learn:read` | The lessons you finished |
| `learn:computer` | The id of the lab computer you have open |
| `learn:files` | The lab and lesson files that you save in the editor, so that they come back on a new computer. Never a `.env` file. They go to your own Fleet computer and nowhere else |
| `learn:exam` | Your answers while an exam is open; removed when they are sent |
| `learn:test` | Your answers while a course test is open, one entry for each course; removed when they are sent. After a pass it holds only that you passed, for the tick in the outline |
| `learn:owner` | The GitHub name whose progress is under the keys above. When you switch to another account, the progress, files and answers of the first one stay in this browser under the same keys with `@` and its name, and come back when you switch back |
| `learn:back` | The page to return to after you sign in; removed when you are back |
| `learn:lang` | The language you chose here before 27 December 2026, `en` or `uk`. It counts until you choose again; then the cookie `flisk_lang` below does |
| `learn:certlang` | The language you chose for your certificate, `en` or `uk` |
| `learn:certname` | The name you typed for your last certificate, so that the next one can suggest it |

Practice exam answers are graded in the page. They are not saved or sent, and they are gone when you close or reload it.

If you come from an old practice.flisk.si link, your finished steps travel in the part of the address after `#done=`. Browsers do not send that part to a server. The page saves the steps in `learn:done` and removes them from the address.

## The microphone

Press the microphone and talk, and your words are typed into the box. Nothing is sent by itself. A small frame of inference.flisk.si listens, only after you press it. It writes the words in your browser where it can, and then your voice stays on your device; the mic says so. Where it cannot, or while the model still loads, the sound goes to Flisk, which writes it down and does not keep it. Learn never gets the sound.

## Cookies

| Cookie | What it holds | How long |
| --- | --- | --- |
| `__Host-flisk_learn` | Your GitHub name and number, an end date and a signature. Scripts cannot read it. It keeps you signed in | 7 days |
| `learn_name` | Your GitHub name, so a page can show it. It gives no access | 7 days |
| `__Host-flisk_learn_state` | A random value that protects the sign-in | 10 minutes |
| `flisk_lang` | The language you chose in the header, two letters. It is set only when you choose, and all flisk.si sites read it | 1 year |

Signing out removes `__Host-flisk_learn` and `learn_name`. The Flisk bar at the top of the page sets its own cookies for all flisk.si sites: `flisk_theme`, `flisk_map`, `flisk_pins` and `flisk_recent` hold the look and the products you chose or opened there, for up to a year.

## The Flisk Foundations exam

When you take the exam, Learn keeps this on a server at Cloudflare, under your GitHub number:

| What | How long |
| --- | --- |
| Your GitHub name, the date, the version of the questions and your score for each area | Until you delete it |
| The questions of an exam that you have started, and their right answers | Until you send your answers, or until you delete your results |
| Which questions you have had, so that the next exam has others | Until you delete your results |
| The date of your last exam | Until you delete your results, but at least 3 days, because you can take one exam in 3 days |
| A certification code, if you passed: 12 random letters and digits, and the name you typed for it | Until you delete your results |

It does not keep your answers. Your results, your score and your score for each area are private: only you can see them, and they are never public. **Delete my results** on the [exam page](https://learn.flisk.si/exam/foundations) deletes them from Learn at once. Learn also counts how many exams were finished and passed, without names.

## The certificate for a finished app

At the end of the course on Node.js and React you can press **Check my app**. Nothing is checked before that. Learn then opens, as any visitor could, `package.json` in the public repository you name and your app at its address on `app.flisk.si`. GitHub and your app see a request from Learn, without your name in it beyond the address itself. Learn does not keep what they answer, only the result:

| What | How long |
| --- | --- |
| If every line passes: your GitHub name, the name of your repository, the address of your app, the date, the version of the check and a certificate code | Until you delete your results |
| The name you type for the certificate. You can leave it empty | Until you empty it, or until you delete your results |
| The times you changed that name in the last hour, because there is a limit for each hour | Until you change it again after that hour, or until you delete your results |
| The times you pressed Check my app in the last hour, because there is a limit for each hour | Until you check again after that hour. If you delete your results, at most 3 days |

Your `LEARN_CODE` is worked out from your GitHub number each time and is not stored. It is not a password: your app shows it to everyone, and it works only for you. The certificate, its PDF and its pictures are drawn in your browser and are not sent to us. Only the name you type is, when you press Save name.

**Delete my results** on the [exam page](https://learn.flisk.si/exam/foundations) deletes the certificate too.

## The certificate for the labs of a course

When you press **Check** on a lab step while you are signed in, and the step passes, Learn keeps that on a server at Cloudflare, under your GitHub number. It counts toward the certificate of that course. A step that does not pass, or that you marked as done yourself, is not kept there.

| What | How long |
| --- | --- |
| Which lab steps passed, and when | Until you delete your results |
| When every step of a course that Learn can check has passed: your GitHub name, the course, the date, how many steps were checked and how many were not, the version of the check and a certificate code | Until you delete your results |
| The name you type for the certificate. You can leave it empty | Until you empty it, or until you delete your results |
| The time you pressed Delete my results, so that a check that is running at that moment is not kept | 10 minutes, or as long as the date of your last exam (at most 3 days) |

It does not keep your files, your commands or their output.

## The test at the end of a course

Some courses end with a short test. It needs a sign-in, and Learn keeps this on a server at Cloudflare, under your GitHub number:

| What | How long |
| --- | --- |
| The questions of a test that you have started, and their right answers | Until you pass, start another test after 7 days, or delete your results |
| Which questions you have had, and the time of the last test that you did not pass | Until you pass that test or delete your results |
| If you pass: your GitHub name, the course, the date, the pass mark, the version of the check and a certificate code | Until you delete your results |
| The name you type for the certificate. You can leave it empty | Until you empty it, or until you delete your results |

It does not keep your answers. After a test that you did not pass, it keeps how many were right and which lessons to read again, so that you still get them when the connection breaks. They go when you start the next test or delete your results. After a test that you passed, it shows you once how many were right and which lessons to read again, and does not keep that.

## The public certification and certificate

A pass and a certificate are private. Each becomes public only when you press **Make public**, and you can press **Make private** at any time. Nothing is published for you.

A public certificate shows these things, and only these: your GitHub name and number, the name you typed for it, the certificate name, the date your app was checked, the name of your repository, the address of your app, the version of the check and the certificate code. A certificate for labs shows how many lab steps were checked and how many were not, in place of the repository and the app. It has no end date. If you change the name while the certificate is public, the list below has the new one at once. The public page says that you wrote the name yourself. It says that the check was not supervised and that help from AI was allowed. Everything below is the same for a certificate.

When your certification is public, anyone can see these things, and only these: your GitHub name and number, the name you typed for it, the certification name (Flisk Foundations), the date you passed, the date it is valid until (12 months later), the version of the questions, and the certification code. Learn lists them at `learn.flisk.si/api/badges/public.json`, and answers "is this still valid?" for each code at `learn.flisk.si/api/badge/<code>`. The page `badges.flisk.si/learn/<code>/` is built from that list. It never shows a score, an answer or a question. It says the exam is open book and not supervised, and what the pass mark is.

If you change your GitHub name, the public certification shows the new name the next time you open the exam page, or a public certificate's course page, signed in.

**Taking it down.** **Make private** removes your certification from the list and from the validity answer at once; the answer for that code becomes "withdrawn". **Delete my results** first removes your certification from the list. If that does not work, nothing is deleted and you are told, so you can try again. A code that was never public, or was withdrawn, gets the same "withdrawn" answer.

**What stays up for a while.** badges.flisk.si is a static page that is rebuilt a few times a day, so after you make it private or delete your results the old copy of the page can stay up for a few hours, sometimes longer, and GitHub Pages may keep a copy a little longer. Anyone who opens it in that time sees "withdrawn", because the page asks Learn when it opens. **LinkedIn keeps its own copy of a preview** when a link is shared there. Flisk cannot clear that copy; you can ask LinkedIn to refresh it, or delete your post.

## What goes to a server

These things leave your browser:

- **Signing in.** login.flisk.si signs you in with GitHub and tells Learn your GitHub name and number. Learn talks to GitHub itself only when you press Check my app.
- **Labs.** Commands and files you run, open or save in a lab or a lesson go through Learn to fleet.flisk.si with your GitHub name, and on to your computer there. A provider key you paste goes to Fleet, which keeps it; Learn does not. See [Fleet's privacy page](https://fleet.flisk.si/privacy).
- **Questions on the Ask page.** The question goes to Learn, and with matching passages from the Flisk docs to the model on inference.flisk.si. Do not put secrets in a question. To limit questions per visitor, Learn keeps a counter under your IP address for about a day.
- **When a step does not work in a lab.** If a step that uses a Flisk product does not work, or you press "It did not work" or "Skip this step", Learn writes a row to traces.flisk.si: the product, the lab, the step, the exit code or which button you pressed, and the version of Learn. It holds no name, no website, no output and nothing you typed, and it is deleted after 14 days. To limit the buttons per visitor, Learn keeps a counter under your IP address for about a day.
- **When something breaks.** If Learn answers with an error, is very slow, or refuses a request because of a limit, it writes a row to traces.flisk.si: which part of Learn, the place in our code, the version of Learn, the status, how long it took, and a short error message. Text in double quotes, addresses, emails and keys are taken out of the message. It holds no name, and it is deleted after 14 days. Cloudflare, which runs Learn, also keeps Learn's error messages, cleaned in the same way, for a few days, and traces.flisk.si copies them from there.
- **When a page breaks in your browser.** If a script of a Learn page fails, your browser tells Learn, which writes a row to traces.flisk.si: the first part of the page's path, the type of the error, the error message only when it is one of the browser's own sentences about our code, the script and line, and the version of Learn. It holds no name, sign-in or IP address, Learn does not read what you typed into the page, and the row is deleted after 14 days.

## Other services a page loads

- flisk.si: the Flisk bar.
- badges.flisk.si (GitHub Pages): when your certification or certificate is public, the exam page, or the course page with your certificate, asks whether its public page is live, so GitHub receives your IP address and the code.
- flisk.sh and analytics.flisk.si: Flisk Analytics counts page views, link clicks, how far a page is scrolled, and these steps: starting, continuing, being halfway in and finishing a course, pressing sign in, checking an app and passing the check. They are counted without your GitHub name or your repository. It sets no cookies; it keeps a random visit id in `sessionStorage` until you close the tab. Open any page with `#flisk-ignore` at the end of its address to stop being counted.

The typeface, Flisk Sans, loads from GitHub (raw.githubusercontent.com, with its stylesheet from flisk.si), so GitHub receives your IP address. A download of a certificate picture loads it from there again. Inter and Space Grotesk, the fonts of the Flisk bar, are served from this site. No page asks Google Fonts or cdnjs for anything.

## Contact

Questions, or a request to remove your data: open an issue at https://github.com/flisk-sh/learn/issues. Issues are public, so leave private details out.
