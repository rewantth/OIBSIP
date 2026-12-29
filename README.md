# OIBSIP

My web development tasks from the Oasis Infobyte internship (OIBSIP), written in plain HTML, CSS and JavaScript.

## Tasks

| Task | What it is |
| --- | --- |
| [Landing page](landing-page/) | Front page for a sample international travel agency. |
| [Portfolio](portfolio/) | Personal page with an about section, skills and a contact form. |
| [Temperature converter](temperature-converter/) | Converts between Celsius, Fahrenheit and Kelvin, with a saved history. |

[index.html](index.html) shows all three on one page, each with a preview you can use.

## Running the pages

Clone the repo and open `index.html` in a browser. There is nothing to build.

```bash
git clone https://github.com/rewantth/OIBSIP.git
```

## Using the converter

The result updates as you type. Convert, or the Enter key, saves the conversion to the history, which holds the last ten and stays in your browser. Select an entry to load it again.

| Key | Action |
| --- | --- |
| Enter | Convert and save |
| Escape | Clear the value |
| Alt+X | Swap the units |

## Contact form

The portfolio has no server behind it. Sending the form opens your email app with the message filled in.

## Checks

You need Node.js 24.8 or newer, or 22.22 or a later 22 release.

```bash
npm ci
npm run check
```

This validates the HTML, checks that local links, assets and anchors exist, and runs the tests. GitHub Actions runs the same steps on every pull request and on pushes to `main`. External links are not checked.

## License

[MIT](LICENSE)
