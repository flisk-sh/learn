---
title: Certificate, README and interview
minutes: 14
icons: [checks, grow]
computer: own
book: [{ book: extended, page: 18 }]
sources:
  - [How Ship runs and stops an app, https://github.com/flisk-sh/ship#readme]
  - [About READMEs (GitHub), https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes]
  - [Pinning items to your profile (GitHub), https://docs.github.com/en/account-and-profile/how-tos/profile-customization/pinning-items-to-your-profile]
---
**You have an app that works, and you know every part of it.** Now make it easy for somebody else to see that.

## Get the certificate

Open [the page of this course](/courses/node-react), sign in, type the name of your repository and press **Check my app**. Learn looks at the app itself, as any visitor could:

- The repository is public, has React and a start script.
- The app answers at its address.
- `/api/learn` gives your own code, so the settings are yours.
- `/api/jobs` gives a list, and adding without the password is refused.
- The page has your Analytics tag.

If the app sleeps, the check wakes it. Try again after a few minutes. When a line is not right, it says what to change.

The certificate is called **Node.js and React on Flisk**. It says what was checked, and nothing more. Type your name as on your CV, and look at the preview. It is private until you make it public, on the same page. Then you can print it, save it as a PDF, and add it to your LinkedIn profile. The QR code on it opens the public page, where anybody can check it. Your app may be asleep when somebody follows the link, so say in your README that waking takes a few minutes.

## Five honest lines

An interviewer gives a project about a minute. Put these five lines at the top of your `README.md`, in your own words:

```text
What it is: a job application tracker with a React page and a Node.js API.
Try it: https://job-tracker-your-name.app.flisk.si (it may sleep; waking takes a few minutes)
What I built: the API, the page, the tests and the deploy. I followed a course and added the ... myself.
What was hard: ...
What it does not do: it keeps no data after a restart. For real users I would add a database.
```

The third and the fifth line make people trust the others. Say that it comes from a course. Then change something that the course does not have, so that a part is only yours: a status that you can edit, sorting, a second page. Do it with a branch and a pull request.

Pin the repository on your GitHub profile, so that it is the first thing people see there.

## What to show in ten minutes

1. **The app on your phone** or theirs. Open it before the call starts, so that it is awake.
2. **One pull request.** The text, the test and the green check.
3. **`server/app.js`.** It fits on one screen. Explain why the password comes before the body.
4. **The numbers.** Which event you count, and why that one.

## Questions they will ask

Read each question, answer it aloud, and only then read on.

**Why does the server check the input when the form does it already?** The form helps an honest visitor. Anybody can send a request without the form, so only the server's check protects the data.

**Why 401 before you read the body?** A stranger should cost the server as little as possible. If it read the body first, anybody could keep it busy with large requests.

**How do you compare the password?** With `timingSafeEqual` on two hashes of the same length. A normal comparison stops at the first difference, and the time can give a hint. If the password is not set, nobody gets in.

**Is one password enough?** For one owner, yes. It is random, it travels over HTTPS, and it is not in the repository. For more people I would use a sign-in service, so that each person has an account and I store no passwords.

**Why is the filtered list not in state?** It follows from the list and the text. Keeping it as well would give me two truths to keep equal.

**What does the function that `useEffect` returns do?** It cleans up. Here it aborts the request when the component goes away, so an old answer cannot change a page that has moved on.

**What happens with two servers?** Each would have its own list, because it is in memory. That is the first reason for a database.

**What happens to the data on a deploy?** It is gone, and the README says so. The machine is new each time. I would move the list to a database outside, and `server/jobs.js` is the only file that changes.

**How do you know that it works after a change?** The tests call the real API over HTTP. GitHub runs them and the build on every pull request. After the release I open the app and look at the events.

**What would you do next?** Choose one real thing and say why it comes first. *A database, because now a restart loses data* is better than a list of ten technologies.

You will also get a question that you cannot answer. Say what you know, and how you would find out the rest. People hire the second half of that sentence.
