# Star Fencing &amp; Landscaping

Website rebuild for [Star Fencing &amp; Landscaping](https://www.starfencingandlandscaping.co.uk/), a family run fencing, landscaping and driveway company based on Hay Lane in Swindon, Wiltshire.

Static site: plain HTML, CSS and vanilla JavaScript. No build step, no dependencies.

## Running it

Any static server will do:

```bash
python -m http.server 8777 --directory site
```

Then open `http://localhost:8777`.

## Structure

```
site/                 the website
  index.html          home
  contact.html        quote wizard
  privacy.html        UK GDPR privacy policy
  styles.css          design system and all styles
  main.js             reveals, slider, mobile nav, before/after, form
  images/             optimised build assets
images/
  site/               job photography scraped from the existing site
  facebook/           marketing graphics from the Facebook page
  reference/          client supplied logo, ads and reference shots
research/             design teardown notes
context.md            client brief: services, brand, contact details, open questions
```

## Design

The visual system is ported from a teardown of the Harmone Framer template, documented in [`research/2026-08-18-harmone-teardown.md`](research/2026-08-18-harmone-teardown.md).

Harmone's neutral palette is kept as-is. Its lime accent is swapped for the forest green sampled from the Star Fencing logo, since lime clashed with the green and navy brand mark.

| Token | Value | Role |
|---|---|---|
| `--cream` | `#F4F3EA` | page background |
| `--cream-2` | `#EAE8D8` | cards, secondary sections |
| `--ink` | `#1A1A17` | dark sections, footer |
| `--ink-card` | `#343429` | service cards |
| `--accent` | `#496E36` | primary accent, from the logo |
| `--accent-light` | `#7CA248` | accent on dark grounds |
| `--gold` | `#D6B646` | stars, small highlights |

Type is Manrope throughout, at `0` letter-spacing, on Harmone's scale.

Every entry animation is progressive enhancement: the hidden states are scoped behind a `.js` class set by an inline script, so the page renders fully visible if JavaScript fails.

## Status

The contact form is built but **not yet connected**. `ENDPOINT` at the top of `site/main.js` is intentionally empty and needs the Google Apps Script URL pasting in once the backend is set up.

See the open questions at the bottom of [`context.md`](context.md) before going live, in particular the review counts and the logo source file.
