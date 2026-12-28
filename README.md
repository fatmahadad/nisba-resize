# Nisba — نسبة

![nisba-resize screenshot](screenshot.png)

A desktop batch image resizer and format converter. Drop a pile of pictures in, pick a width, a height, a percentage or a longest side, choose JPEG, PNG or WebP, and the app shows the new size of every picture next to the old one before anything is saved.

- **Tech:** HTML, CSS, JavaScript, Electron (canvas for the resizing)
- **Live demo:** https://fatmahadad.github.io/nisba-resize/
- **Code:** this repository
- **Tests:** `npm test` (the sizing rules, the byte formatting and the output naming)

## What it does

- Four ways to resize: by width, by height, by percentage, or fit the longest side.
- Keeps the shape of the picture; never rounds a side down to zero.
- Small pictures are left alone unless you tick "تكبير الصور الصغيرة".
- Converts between JPEG, PNG and WebP, with a quality slider for the lossy formats.
- Shows the size before and after, the saving per picture and the saving of the whole batch.
- Downloads one result or all of them; nothing is uploaded anywhere.

## Run it

```bash
npm install
npm start
```

Built by Fatma Hadad as a portfolio project. The demo above is the app itself, running in the browser.
