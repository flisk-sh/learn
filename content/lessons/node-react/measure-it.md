---
title: Who opens it, and what they do
minutes: 11
icons: [flisk-analytics]
computer: own
sources:
  - [Flisk Analytics, https://github.com/flisk-sh/analytics#readme]
  - [Limits of Flisk Analytics, https://github.com/flisk-sh/analytics/blob/main/docs/adr/0006-sign-in-is-open-with-limits.md]
  - [What the tracker sends, https://github.com/flisk-sh/analytics/blob/main/docs/tracker.md]
  - [Beacon API (MDN), https://developer.mozilla.org/en-US/docs/Web/API/Beacon_API]
---
**An app without numbers leaves you guessing.** Does anybody open it? On a phone or on a computer? Do they do the thing that you built it for?

## Add the site

1. Open your project in [Flisk Platform](https://platform.flisk.si). The step **Count your visits** is next. Press **Connect**. Analytics opens. Sign in with GitHub.
2. Your address is in the form already. Read it, and press **Add website**. If you open [analytics.flisk.si/new](https://analytics.flisk.si/new) yourself, type the address without `https://`. Analytics accepts an address on `app.flisk.si` only when it ends in your own GitHub name.
3. The next page shows one line to install. Choose **HTML** and copy it. **React (Vite)** has the same line, and an example of an event.

The line looks like this. `data-domain` says which site the visit belongs to, so it must be your own address:

```html
    <script defer data-domain="job-tracker-your-name.app.flisk.si" src="https://analytics.flisk.si/a.js"></script>
```

In `index.html`, put it on its own line above `</head>`. Your page is one file, so once is enough.

- `defer` lets the page load first. Your visitors never wait for the numbers.
- The script sets no cookie. A visitor is a code that changes every day, so nobody is followed from one day to the next.

Everybody who signs in can use Analytics, for 3 sites. You get 1,000 page views and events a day together. That is plenty for a portfolio. What comes after that is not counted until the next day, and your app does not notice.

## Count what matters

A page view says that somebody came. An **event** says that they did something. In this app the thing that matters is adding an application.

In `src/App.jsx`, change the function `added`:

```jsx
  function added(job) {
    setJobs((list) => [...list, job]);
    // Counts that an application was added. It sends the name of the event, never the company or the role.
    window.flisk && window.flisk('job_added');
  }
```

- It is called after the server said yes, not when the button is pressed. A count of clicks would include every wrong password.
- `window.flisk &&` keeps the app working when the script is not there. An ad blocker can stop it. Your numbers will always be a little lower than the truth.
- Only the name is sent. Never put a name, an email address or text that somebody typed into an event.

Send it online:

```bash
npm test
npm run build
git add .
git commit -m "Count visits and added applications"
git push
```

While the app runs, Ship sees the push and deploys it within a few minutes. If it sleeps, open the page: it wakes with the newest code.

## See your own visit

Analytics does not count the owner. It knows you by your sign-in, and by the browser and the network that you used it from. That is good, because your own hundred visits would hide the three real ones. To see that it works, come as somebody else:

1. Open the app **on your phone**, and do not sign in to Analytics there.
2. Add an application with your password.
3. On your computer, open your site in Analytics and choose **Today**.

A second browser on your computer works as well. A private window does not, because it looks the same from outside.

After a minute you see a visitor. Open these tabs:

| Tab | What you see |
| --- | --- |
| **Top pages** | `/`, the only page you have |
| **Events** | `job_added`, with a count of 1 |
| **Devices** | Mobile |

Then open your project in [Flisk Platform](https://platform.flisk.si) and press **Check again** while the app is awake. It finds the line in your page, and all four steps are done.

## When nothing arrives

Look at it in the order in which it travels:

1. **Is the line in the live page?** Open the page online and choose *View source*. No line means that the new code is not online yet.
2. **Is the address in `data-domain` exactly yours?** A visit for another name is dropped.
3. **Does the browser send it?** Open the developer tools, then **Network**, and look for a request to `analytics.flisk.si/e`. If it is blocked, it is your ad blocker.
4. **Are you the owner?** Then you are not counted. Use the phone.

Visits on `localhost` are never counted, so you can work without spoiling your numbers.

## Read them like somebody who decides

One visit proves only that the wire is connected. Later, compare two numbers: visitors, and how many of them did the thing. If a hundred people come and nobody uses the app, more visitors will not help. That is a sentence that a team likes to hear from a developer.
