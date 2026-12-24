# Shopify Theme Performance Checklist: 45 speed fixes for LCP, CLS and INP

Shopify Theme Performance Checklist is a free, open-source interactive **Shopify theme speed checklist** for store owners, freelancers and theme developers that lists 45 theme code fixes with before/after Liquid snippets: responsive images with `image_url` and `srcset`, lazy loading, fonts, app cleanup, **LCP, CLS and INP** fixes, Liquid render loops, preload and critical CSS. Tick items off to get a score that is saved in your browser. Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).

**Live checklist:** https://asimcreative.github.io/shopify-theme-performance-checklist/

[![CI](https://github.com/asimcreative/shopify-theme-performance-checklist/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/shopify-theme-performance-checklist/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) [![Items: 45](https://img.shields.io/badge/checklist-45%20items-0f7a4f.svg)](CHECKLIST.md) [![Core Web Vitals](https://img.shields.io/badge/Core%20Web%20Vitals-LCP%20%7C%20CLS%20%7C%20INP-8fdc5f.svg)](#core-web-vitals-targets) [![Shopify Online Store 2.0](https://img.shields.io/badge/Shopify-Online%20Store%202.0-95bf47.svg)](https://shopify.dev/docs/storefronts/themes) [![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-222.svg)](https://asimcreative.github.io/shopify-theme-performance-checklist/)

**Run it locally:** `git clone https://github.com/asimcreative/shopify-theme-performance-checklist.git && cd shopify-theme-performance-checklist && npm start`

[![Shopify Theme Performance Checklist: score panel, Core Web Vitals targets and the first checklist items with impact and metric tags](docs/screenshot.png)](https://asimcreative.github.io/shopify-theme-performance-checklist/)

Most "speed up your Shopify store" advice stops at "compress your images and remove apps". This checklist shows **what to change in the theme code**: the exact Liquid filters, parameters and patterns, with the code before and after, why it matters, and which Core Web Vital it improves. It is written for store owners who edit their theme, freelancers who audit stores, and theme developers.

## Features

- **45 fixes in 10 areas**: measuring, images, fonts, apps and third-party scripts, LCP, CLS, INP, Liquid render loops, preload and resource hints, critical CSS.
- **Before/after code** for most items: Liquid for theme code and JavaScript for INP fixes, with copy buttons.
- **Impact and metric tags**: every item is rated high, medium or low impact and tagged with the metric it improves (LCP, CLS, INP, TTFB).
- **Weighted score**: high impact items count 3, medium 2, low 1. Mark items "not applicable" (no slideshow, no chat app) to leave them out.
- **Saved in your browser**: progress lives in `localStorage`. Export it as JSON to share an audit with a client or move it to another browser, and import it back.
- **Next best steps**: the open items with the highest impact, so you always know what to do next.
- **Search and filters** by text, status and impact. Light and dark theme, keyboard accessible, works at 360px, prints cleanly.
- **No tracking, no CDNs, no build step**: plain HTML, CSS and ES modules.
- **Markdown version**: [CHECKLIST.md](CHECKLIST.md) is built from the same data, for reading on GitHub or pasting into an audit document.

## Core Web Vitals targets

| Metric | What it measures | Good |
| --- | --- | --- |
| LCP | Largest Contentful Paint: when the main image or heading appears | 2.5 s or less |
| CLS | Cumulative Layout Shift: how much the page jumps while loading | 0.1 or less |
| INP | Interaction to Next Paint: how fast taps and clicks respond | 200 ms or less |

## Examples

Responsive images instead of `img_url: 'master'`:

```liquid
{{ product.featured_image
  | image_url: width: 1500
  | image_tag:
    widths: '360, 540, 720, 990, 1500',
    sizes: '(min-width: 990px) 50vw, 100vw',
    loading: 'lazy'
}}
```

Eager and high priority for the first section only, lazy everywhere else:

```liquid
{%- liquid
  assign loading = 'lazy'
  assign priority = 'auto'
  if section.index == 1
    assign loading = 'eager'
    assign priority = 'high'
  endif
-%}
{{ section.settings.image | image_url: width: 2000 | image_tag: loading: loading, fetchpriority: priority, sizes: '100vw', widths: '750, 1100, 1500, 2000' }}
```

No more loops over every collection:

```liquid
{%- for product in collections['featured'].products limit: 8 -%}
  {% render 'card-product', card_product: product %}
{%- endfor -%}
```

See [CHECKLIST.md](CHECKLIST.md) for all 45 items.

## Usage

**Online:** open the [live checklist](https://asimcreative.github.io/shopify-theme-performance-checklist/), expand an item with **Why and how**, tick it when done.

**Locally:**

```bash
git clone https://github.com/asimcreative/shopify-theme-performance-checklist.git
cd shopify-theme-performance-checklist
npm start
# open http://127.0.0.1:8080 (PORT=3000 npm start for another port, HOST=0.0.0.0 to open it to your network)
```

The page uses ES modules, which browsers do not load from `file://`, so use the small built-in server (no dependencies).

**Audit workflow for freelancers:** run PageSpeed Insights on the home, a collection and a product page, go through the checklist with the client's theme open, mark what does not apply, and send the exported JSON (or a printed PDF of the page) with your notes.

## Project structure

| Path | What it is |
| --- | --- |
| `js/data/*.js` | The checklist, one file per area. Edit these to add or change items. |
| `js/checklist-data.js` | Area order, impact weights and metric thresholds. |
| `js/score.js`, `js/storage.js`, `js/highlight.js` | Scoring, saved progress and code highlighting (pure functions, unit tested). |
| `js/app.js`, `index.html`, `css/styles.css` | The interactive page. |
| `scripts/build-markdown.mjs` | Builds `CHECKLIST.md` from the data (`npm run build`). |
| `scripts/lib/liquid.mjs` | Liquid tag balance checker used by the tests. |

## Tests

```bash
npm test
```

Run `npm install` once first: jsdom is needed for the page tests. `node --test` checks that every item is complete (ids, impact, metrics, steps, before and after), that every **Liquid sample has balanced tags** and closed output tags, that JavaScript samples parse, that "after" samples never reintroduce `img_url`, `{% include %}`, Google Fonts links or blocking scripts, that `CHECKLIST.md` matches the data, and that the page has its meta tags, local assets and labelled controls. Scoring and storage (including broken or blocked `localStorage` and invalid imports) have their own tests, and `test/app.test.mjs` runs the page script against `index.html` in jsdom.

## FAQ

### Is the Shopify Theme Performance Checklist free?

Yes. The checklist and its source code are free and open source under the MIT licence. There is no sign-up, no tracking and no cookies.

### Will this get my store to 100 on PageSpeed Insights?

Probably not, and it does not need to. Shopify's own scripts and checkout features cost some points on every store. Aim for good Core Web Vitals from real visitors (the targets above), which is what search engines and customers notice.

### Is this for Dawn only?

No. Examples use Dawn's naming because it is Shopify's reference theme, but every item applies to any Online Store 2.0 theme, and most to older themes too.

### Do I need to code?

Items under measuring, apps and fonts are mostly settings and cleanup. Image, LCP, CLS and Liquid items need small edits in **Online Store > Themes > Edit code**. Always duplicate the theme first.

### Where is my progress stored?

Only in your browser's `localStorage` under `stpc-progress-v1`. Nothing is sent anywhere. Clearing site data removes it, so export it if it matters.

### Can I add my own items?

Yes: add an object to a file in `js/data/`, run `npm run build` and `npm test`.

## Contributing

Corrections and new items are welcome. Keep items practical (a fix someone can apply today), include the reason and, where code is involved, a before and after sample. Run `npm run build` and `npm test` before opening a pull request.

## License

[MIT](LICENSE) © 2026 Muhammad Asim Saleem

Built by [Asim Saleem](https://www.asimsaleem.dev). Shopify, Liquid and Dawn are trademarks of Shopify Inc.; this project is not affiliated with Shopify.
