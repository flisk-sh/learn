---
title: Put it on a web page
minutes: 12
files: [index.html]
icons: [first-code]
sources:
  - [HTML basics (MDN), https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website/Creating_the_content]
---
Other people will not open a terminal. They will open a page. Save this as `index.html` next to your program:

```html
<!doctype html>
<meta charset="utf-8">
<title>My calculator</title>
<h1>My calculator</h1>
<label>How many <input id="amount" type="number" value="4"></label>
<label>Price of one <input id="price" type="number" value="2.5"></label>
<p id="total"></p>
<script>
  const show = () => {
    total.textContent = `Total: ${amount.value * price.value}`;
  };
  amount.oninput = price.oninput = show;
  show();
</script>
```

On your own computer, double-click the file. It opens in your browser. Change a number and the total changes at once.

**HTML** is what is on the page: a title, two boxes and a line of text. The part between `<script>` and `</script>` is JavaScript, the same language as your program: it decides what happens.

The page is on your computer only. The course [Publish and get found](/courses/publish) shows how to give it to other people.
