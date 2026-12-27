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

Now open it in a browser. The computer on this page has no window that can show your page, so do this part on your own computer. Copy the code into a text editor there:

- **Visual Studio Code:** save it as `index.html`.
- **Notepad on Windows:** in *Save as*, choose *All files* as the type. Else Notepad makes `index.html.txt` of it, and that opens as text.
- **TextEdit on a Mac:** choose *Format*, *Make Plain Text* first, then save it as `index.html`.

Double-click the file. It opens in your browser. Change a number and the total changes at once.

**HTML** is what is on the page: a title, two boxes and a line of text. The part between `<script>` and `</script>` is JavaScript, the same language as your program: it decides what happens.

## What the script says

- Each box has an `id`, which is its name. The script uses the names `amount`, `price` and `total`.
- `const show = () => { ... }` is a **function**: a few lines with a name, `show`, that run only when somebody calls them. `() =>` is how JavaScript writes "here comes a function".
- `amount.value` is what stands in the box. `total.textContent = ...` puts text into the empty line of the page.
- `amount.oninput = price.oninput = show;` tells both boxes: when somebody types in you, run `show`.
- `show();` runs it once at the start, so that a total is there before you type.

The page is on your computer only. The course [Publish and get found](/courses/publish) shows how to give it to other people.
