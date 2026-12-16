# Shopify Theme Performance Checklist

<!-- Built from js/data/*.js with `npm run build`. Edit the data files, not this file. -->

45 practical fixes for a faster Shopify theme, grouped by area, each with why it matters, the steps, and before/after Liquid where code is involved. Use the [interactive checklist](https://asimcreative.github.io/shopify-theme-performance-checklist/) to tick items off and get a score; your progress stays in your browser.

## Core Web Vitals targets

| Metric | Name | Good |
| --- | --- | --- |
| LCP | Largest Contentful Paint | 2.5 s or less |
| CLS | Cumulative Layout Shift | 0.1 or less |
| INP | Interaction to Next Paint | 200 ms or less |
| TTFB | Time to First Byte | 0.8 s or less |

Impact weights used by the score: high = 3, medium = 2, low = 1. Items marked "not applicable" are left out of the score.

## Contents

- [Measure and verify](#measure-and-verify) (3)
- [Images](#images) (7)
- [Fonts](#fonts) (4)
- [Apps and third-party scripts](#apps-and-third-party-scripts) (6)
- [LCP: Largest Contentful Paint](#lcp-largest-contentful-paint) (4)
- [CLS: Cumulative Layout Shift](#cls-cumulative-layout-shift) (4)
- [INP: Interaction to Next Paint](#inp-interaction-to-next-paint) (4)
- [Liquid render loops](#liquid-render-loops) (7)
- [Preload and resource hints](#preload-and-resource-hints) (3)
- [Critical CSS and stylesheets](#critical-css-and-stylesheets) (3)

## Measure and verify

Use real-user data to decide what to fix, and lab tests to check each change.

### 1.1 Check Core Web Vitals from real visitors

**Impact:** High | **Improves:** LCP, CLS, INP | **ID:** `real-user-data`

Lab scores change from run to run and do not match your customers' phones and networks. Real-user data is what search engines use, and it tells you which metric actually needs work.

1. In Shopify admin, open Online Store > Themes and the web performance report (Core Web Vitals from real visits).
2. Check the "Discover what your real users are experiencing" section of PageSpeed Insights for your home, a collection and a product URL.
3. Write down LCP, CLS and INP for mobile before you change anything.

### 1.2 Test the home, collection, product and cart pages on mobile

**Impact:** Medium | **Improves:** LCP, CLS, INP | **ID:** `test-key-templates`

Each template has different sections and apps. Most visits from ads land on product and collection pages, not the home page.

1. Run PageSpeed Insights (mobile) on one URL of each template, three times, and keep the median.
2. In DevTools, use the Performance panel with 4x CPU slowdown to feel what a mid-range phone feels.
3. Test with your real apps enabled, on the published theme or a preview link.

### 1.3 Change one thing at a time and keep a log

**Impact:** Low | **Improves:** LCP, CLS, INP | **ID:** `one-change-at-a-time`

When five changes ship together you cannot tell which one helped, or which one broke the add to cart button.

1. Duplicate the theme, make one change, preview, measure, publish.
2. Keep a short log: date, change, before and after numbers.
3. Real-user data takes up to 28 days to fully reflect a change, so compare trends, not single days.

## Images

Serve the right size in a modern format, load the hero first and everything else later.

### 2.1 Use image_url and image_tag with widths and sizes

**Impact:** High | **Improves:** LCP | **ID:** `responsive-images`

img_url and "master" images send the same large file to every phone. image_url with image_tag outputs a srcset, width and height, and Shopify serves WebP or AVIF when the browser supports it.

1. Search the theme for img_url, "master" and hard-coded `<img src=...>` tags.
2. Replace them with image_url (largest width you need) piped into image_tag.
3. Give widths a range that matches your layout and sizes the real rendered width (e.g. 50vw on a two-column product page).

**Before**

```liquid
<img src="{{ product.featured_image | img_url: 'master' }}" alt="{{ product.title }}">
```

**After**

```liquid
{{ product.featured_image
  | image_url: width: 1500
  | image_tag:
    widths: '360, 540, 720, 990, 1500',
    sizes: '(min-width: 990px) 50vw, 100vw',
    loading: 'lazy'
}}
```

### 2.2 Lazy load below the fold, never the hero

**Impact:** High | **Improves:** LCP | **ID:** `lazy-below-fold`

loading="lazy" on the first visible image delays the Largest Contentful Paint. No lazy loading at all wastes bandwidth on images nobody scrolls to.

1. Use section.index to know whether a section is first on the page.
2. First section: loading eager and fetchpriority high. Every other section: loading lazy.
3. On collection grids, make only the first row eager (forloop.index <= 2 on mobile, <= 4 on desktop).

**Before**

```liquid
{{ section.settings.image | image_url: width: 2000 | image_tag: loading: 'lazy' }}
```

**After**

```liquid
{%- liquid
  assign loading = 'lazy'
  assign priority = 'auto'
  if section.index == 1
    assign loading = 'eager'
    assign priority = 'high'
  endif
-%}
{{ section.settings.image
  | image_url: width: 2000
  | image_tag:
    loading: loading,
    fetchpriority: priority,
    widths: '750, 1100, 1500, 2000',
    sizes: '100vw'
}}
```

### 2.3 Give every image a width and height

**Impact:** High | **Improves:** CLS | **ID:** `image-dimensions`

Without dimensions the browser does not know how much space to keep, so text jumps when the image arrives. image_tag adds width and height automatically; hand-written `<img>` tags need them too.

1. Prefer image_tag, which adds width and height for you.
2. For a hand-written `<img>`, compute height from image.aspect_ratio.
3. For CSS-sized containers, set aspect-ratio so the box is reserved before the image loads.

**Before**

```liquid
<img src="{{ image | image_url: width: 600 }}" alt="">
```

**After**

```liquid
<img
  src="{{ image | image_url: width: 600 }}"
  width="600"
  height="{{ 600 | divided_by: image.aspect_ratio | round }}"
  alt="{{ image.alt | escape }}"
  loading="lazy">
```

### 2.4 Upload images at sensible sizes

**Impact:** Medium | **Improves:** LCP | **ID:** `upload-size`

Shopify resizes and converts images on its CDN, but a 6000px, 12 MB PNG still slows uploads, the admin and the first resize. Photos saved as PNG are many times larger than JPEG.

1. Export product photos as JPEG (or WebP) at about 2048 to 3000px on the long side.
2. Keep PNG for logos and graphics with transparency; use SVG for logos where possible.
3. Use the same aspect ratio for all product images so grids stay even.

### 2.5 Use an `<img>` for the hero, not a CSS background

**Impact:** Medium | **Improves:** LCP | **ID:** `hero-not-background`

The browser finds `<img>` tags early with its preload scanner, but a background-image only after CSS is parsed. Backgrounds also cannot use srcset, so phones download the desktop file.

1. Replace inline background-image styles in hero and banner sections with image_tag.
2. Use object-fit: cover on the image to keep the same look.

**Before**

```liquid
<div class="hero" style="background-image: url({{ section.settings.image | image_url: width: 3000 }});">
  <h1>{{ section.settings.heading }}</h1>
</div>
```

**After**

```liquid
<div class="hero">
  {{ section.settings.image
    | image_url: width: 2400
    | image_tag:
      class: 'hero__image',
      loading: 'eager',
      fetchpriority: 'high',
      widths: '750, 1100, 1500, 2000, 2400',
      sizes: '100vw'
  }}
  <h1>{{ section.settings.heading | escape }}</h1>
</div>
<style>
  .hero { position: relative; }
  .hero__image { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
</style>
```

### 2.6 Show a thumbnail instead of loading a YouTube iframe

**Impact:** Medium | **Improves:** LCP, INP | **ID:** `video-facade`

Each YouTube embed loads several hundred KB of JavaScript before anyone presses play. A thumbnail with a play button costs one small image.

1. Render a button with the video thumbnail and a play icon.
2. On click, replace the button with the iframe (autoplay=1) using a few lines of JavaScript.
3. For Shopify-hosted video, use video_tag with preload none and a poster image.

**Before**

```liquid
<iframe src="https://www.youtube.com/embed/{{ section.settings.video.id }}" width="560" height="315" allowfullscreen></iframe>
```

**After**

```liquid
<button type="button" class="video-facade" data-youtube-id="{{ section.settings.video.id }}" aria-label="Play video">
  <img src="https://i.ytimg.com/vi/{{ section.settings.video.id }}/hqdefault.jpg" width="480" height="360" loading="lazy" alt="">
</button>
<script>
  document.addEventListener('click', function (event) {
    var button = event.target.closest('.video-facade');
    if (!button) return;
    var iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + button.dataset.youtubeId + '?autoplay=1';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.width = 560;
    iframe.height = 315;
    button.replaceWith(iframe);
  });
</script>
```

### 2.7 Inline SVG icons instead of icon fonts

**Impact:** Low | **Improves:** LCP, CLS | **ID:** `svg-icons`

An icon font loads a whole font file (and often a third-party stylesheet) for a handful of icons, and icons flash or shift while it loads.

1. Save the icons you use as SVG files in assets or snippets.
2. Output them with inline_asset_content or a render snippet.
3. Remove the icon font stylesheet from theme.liquid.

**Before**

```liquid
<link rel="stylesheet" href="https://cdn.example.com/icon-font/all.min.css">
<i class="icon icon-cart"></i>
```

**After**

```liquid
<span class="icon" aria-hidden="true">{{ 'icon-cart.svg' | inline_asset_content }}</span>
```

## Fonts

Fewer font files, loaded from Shopify, with text visible while they download.

### 3.1 Use the Shopify font library instead of Google Fonts links

**Impact:** Medium | **Improves:** LCP, CLS | **ID:** `shopify-font-library`

A Google Fonts `<link>` opens connections to two extra domains and blocks rendering. Fonts picked with a font_picker setting are served from your store with font_face and font_display: swap.

1. Add font_picker settings (Dawn already has type_header_font and type_body_font).
2. Output @font-face rules with font_face inside `{% style %}` in theme.liquid.
3. Delete the fonts.googleapis.com link and any @import of web fonts in CSS.

**Before**

```liquid
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
```

**After**

```liquid
{%- assign body_font_bold = settings.type_body_font | font_modify: 'weight', 'bold' -%}
{% style %}
  {{ settings.type_body_font | font_face: font_display: 'swap' }}
  {{ body_font_bold | font_face: font_display: 'swap' }}
  :root {
    --font-body-family: {{ settings.type_body_font.family }}, {{ settings.type_body_font.fallback_families }};
  }
{% endstyle %}
```

### 3.2 Preload only the font used above the fold

**Impact:** Medium | **Improves:** LCP, CLS | **ID:** `preload-main-font`

The browser discovers fonts late, after CSS. Preloading the one font used by the hero heading or body text starts it early. Preloading every weight does the opposite and delays the hero image.

1. Pick the single font file used in the first screen (usually the body font regular).
2. Add one preload link with crossorigin (fonts are always fetched in CORS mode).
3. Do not preload bold, italic or icon fonts.

**Before**

```liquid
{%- comment -%} No preload, or every weight preloaded {%- endcomment -%}
<link rel="preload" as="font" href="{{ 'font-300.woff2' | asset_url }}" crossorigin>
<link rel="preload" as="font" href="{{ 'font-400.woff2' | asset_url }}" crossorigin>
<link rel="preload" as="font" href="{{ 'font-700.woff2' | asset_url }}" crossorigin>
<link rel="preload" as="font" href="{{ 'font-800.woff2' | asset_url }}" crossorigin>
```

**After**

```liquid
{%- unless settings.type_body_font.system? -%}
  <link rel="preload" as="font" href="{{ settings.type_body_font | font_url }}" type="font/woff2" crossorigin>
{%- endunless -%}
```

### 3.3 Keep to two families and four font files or fewer

**Impact:** Medium | **Improves:** LCP | **ID:** `limit-font-weights`

Every weight and style is a separate download. Light, regular, medium, semibold, bold and extra bold in two families is twelve files for small visual differences.

1. List the weights your CSS really uses (search for font-weight).
2. Merge near-identical weights (500 into 400, 800 into 700).
3. Use system fonts for small UI text if the brand allows it.

### 3.4 Add font-display: swap to custom @font-face rules

**Impact:** Low | **Improves:** LCP, CLS | **ID:** `font-display-swap`

Without font-display the text stays invisible for up to three seconds on slow connections. Uploaded brand fonts in assets need the rule written by hand.

1. Find @font-face rules in theme CSS and theme.liquid.
2. Add font-display: swap and serve WOFF2 only (all current browsers support it).
3. Choose a fallback font with similar width to limit the shift when the font swaps.

**Before**

```liquid
{% style %}
  @font-face {
    font-family: 'Brand';
    src: url('{{ 'brand.ttf' | asset_url }}') format('truetype');
  }
{% endstyle %}
```

**After**

```liquid
{% style %}
  @font-face {
    font-family: 'Brand';
    src: url('{{ 'brand.woff2' | asset_url }}') format('woff2');
    font-weight: 400;
    font-display: swap;
  }
{% endstyle %}
```

## Apps and third-party scripts

Remove what you do not use, and load the rest after the page is usable.

### 4.1 Uninstall unused apps and delete their leftover code

**Impact:** High | **Improves:** LCP, INP | **ID:** `remove-unused-apps`

Many apps add snippets, script tags or theme.liquid edits that stay after you uninstall the app. Each one can load JavaScript and CSS on every page.

1. List installed apps (Settings > Apps and sales channels) and uninstall the ones you no longer use.
2. In the code editor, search theme.liquid, snippets and sections for the app's name, render calls and external script URLs.
3. Delete leftover snippets and the lines that render them. Duplicate the theme first so you can compare.
4. In the browser DevTools Network tab, filter by "JS" and check every third-party domain is one you still need.

**Before**

```liquid
{%- comment -%} layout/theme.liquid, years after the apps were removed {%- endcomment -%}
{% render 'old-countdown-app' %}
{% render 'old-reviews-app-head' %}
<script src="https://cdn.old-popup-app.example/loader.js"></script>
```

**After**

```liquid
{%- comment -%} Removed: old countdown, reviews and popup app code (uninstalled apps) {%- endcomment -%}
```

### 4.2 Turn off app embeds you do not use

**Impact:** Medium | **Improves:** LCP, INP | **ID:** `app-embeds`

Apps built on theme app extensions load through App embeds. An enabled embed loads its script on every page even if you never configured the app.

1. Open the theme editor > App embeds (the puzzle icon in the left bar).
2. Turn off every embed you do not actively use.
3. Prefer apps that use app blocks, so their code loads only on templates where you add the block.

### 4.3 Load theme scripts with defer

**Impact:** High | **Improves:** LCP, INP | **ID:** `defer-theme-scripts`

A plain `<script src>` in the `<head>` stops HTML parsing until the file is downloaded and run. defer downloads in parallel and runs after parsing, in order.

1. Find script tags in theme.liquid and sections without defer, async or type="module".
2. Add defer to theme scripts. Scripts with type="module" are deferred already.
3. Move inline scripts that depend on them into DOMContentLoaded handlers or into the deferred file.

**Before**

```liquid
<head>
  <script src="{{ 'vendor.js' | asset_url }}"></script>
  <script src="{{ 'theme.js' | asset_url }}"></script>
</head>
```

**After**

```liquid
<head>
  <script src="{{ 'vendor.js' | asset_url }}" defer="defer"></script>
  <script src="{{ 'theme.js' | asset_url }}" defer="defer"></script>
</head>
```

### 4.4 Load chat and popup widgets on first interaction

**Impact:** Medium | **Improves:** INP, LCP | **ID:** `lazy-chat-widgets`

Chat bubbles, spin-to-win popups and review carousels are rarely needed in the first seconds but can add 300 KB or more of JavaScript to every page view.

1. Remove the widget's script tag from theme.liquid (or turn off its app embed if the app allows custom loading).
2. Insert the script after the first scroll, tap or key press, with a timeout as a fallback.
3. A simple WhatsApp link (https://wa.me/) needs no script at all.

**Before**

```liquid
<script src="https://widget.chat-provider.example/widget.js"></script>
```

**After**

```liquid
<script>
  (function () {
    var loaded = false;
    function loadChat() {
      if (loaded) return;
      loaded = true;
      var script = document.createElement('script');
      script.src = 'https://widget.chat-provider.example/widget.js';
      script.async = true;
      document.head.appendChild(script);
    }
    ['pointerdown', 'keydown', 'scroll'].forEach(function (type) {
      window.addEventListener(type, loadChat, { once: true, passive: true });
    });
    setTimeout(loadChat, 8000);
  })();
</script>
```

### 4.5 Move tracking pixels to Customer events

**Impact:** Medium | **Improves:** INP, LCP | **ID:** `pixels-customer-events`

Pixels pasted into theme.liquid run on the main thread before your page is ready. Shopify's Customer events (web pixels) and the official sales channel apps run tracking in a sandbox and work on checkout too.

1. Connect Meta, Google and TikTok through their Shopify sales channel apps where possible.
2. For other tags, add a custom pixel under Settings > Customer events.
3. Remove the old script tags from theme.liquid, then confirm events arrive in each platform's test tool.

### 4.6 Drop jQuery and large libraries used for small jobs

**Impact:** Medium | **Improves:** INP, LCP | **ID:** `drop-heavy-libraries`

Older themes and apps load jQuery, sliders and animation libraries for a toggle or a carousel. Modern themes such as Dawn use small vanilla JavaScript custom elements instead.

1. List the libraries loaded on the home and product pages in DevTools > Network.
2. Replace small uses with native code: `<details>` for accordions, CSS scroll-snap for carousels, `<dialog>` for modals.
3. If an app depends on jQuery, ask the developer for a version without it, or replace the app.

**Before**

```liquid
<script src="{{ 'jquery.min.js' | asset_url }}"></script>
<script src="{{ 'slick.min.js' | asset_url }}"></script>
<div class="js-accordion">...</div>
```

**After**

```liquid
<details class="accordion">
  <summary>{{ block.settings.heading | escape }}</summary>
  <div class="rte">{{ block.settings.content }}</div>
</details>
```

## LCP: Largest Contentful Paint

Make the hero image or heading the first thing the browser fetches and paints. Good: 2.5 s or less.

### 5.1 Preload the hero image with image_tag preload: true

**Impact:** High | **Improves:** LCP | **ID:** `preload-hero-image`

image_tag can send a preload Link header for the image, so the browser starts the download before it has parsed the HTML. Use it only for the image that is actually the LCP element.

1. Find the LCP element in PageSpeed Insights (Diagnostics > Largest Contentful Paint element).
2. If it is an image in the first section, pass preload: true together with fetchpriority high.
3. Preload at most one image per page.

**Before**

```liquid
{{ section.settings.image | image_url: width: 2000 | image_tag: sizes: '100vw' }}
```

**After**

```liquid
{%- liquid
  assign is_first = false
  if section.index == 1
    assign is_first = true
  endif
-%}
{{ section.settings.image
  | image_url: width: 2000
  | image_tag:
    preload: is_first,
    fetchpriority: 'high',
    loading: 'eager',
    widths: '750, 1100, 1500, 2000',
    sizes: '100vw'
}}
```

### 5.2 Avoid a heavy slideshow as the first section

**Impact:** Medium | **Improves:** LCP, CLS | **ID:** `no-autoplay-hero-slider`

Hero sliders load several large images and a slider script before the first slide is stable. A single image or a static banner is faster and usually converts as well.

1. Replace the slideshow with one image banner if you can.
2. If you keep it, make only the first slide eager and every other slide lazy.
3. Turn off autoplay: it also hurts accessibility.

**Before**

```liquid
{%- for block in section.blocks -%}
  {{ block.settings.image | image_url: width: 2400 | image_tag: loading: 'eager' }}
{%- endfor -%}
```

**After**

```liquid
{%- for block in section.blocks -%}
  {%- if forloop.first and section.index == 1 -%}
    {{ block.settings.image | image_url: width: 1500 | image_tag: loading: 'eager', fetchpriority: 'high', widths: '750, 1100, 1500', sizes: '100vw' }}
  {%- else -%}
    {{ block.settings.image | image_url: width: 1500 | image_tag: loading: 'lazy', widths: '750, 1100, 1500', sizes: '100vw' }}
  {%- endif -%}
{%- endfor -%}
```

### 5.3 Do not hide the hero behind a fade-in animation

**Impact:** Medium | **Improves:** LCP | **ID:** `no-hidden-hero-animation`

Text or images that start at opacity: 0 and wait for JavaScript to animate them in are not painted until the script runs, which pushes LCP back by a second or more.

1. Remove "reveal on scroll" classes from the first section.
2. Keep animations for elements below the fold, and only under prefers-reduced-motion: no-preference.

**Before**

```liquid
<h1 class="hero__title animate--fade-in" style="opacity: 0;">{{ section.settings.heading }}</h1>
```

**After**

```liquid
<h1 class="hero__title{% if section.index > 1 %} scroll-trigger animate--fade-in{% endif %}">
  {{ section.settings.heading | escape }}
</h1>
```

### 5.4 Keep server rendering fast (TTFB)

**Impact:** Medium | **Improves:** TTFB, LCP | **ID:** `fast-server-response`

Shopify caches pages, but Liquid still runs on cache misses, for logged-in customers and for every cart change. Slow Liquid delays the first byte and everything after it.

1. Profile pages with the Shopify Theme Inspector for Chrome extension to find slow sections and snippets.
2. Fix the expensive loops listed in the Liquid section of this checklist.
3. Remove sections that are hidden on every device but still rendered.

## CLS: Cumulative Layout Shift

Reserve space for everything that loads late so nothing jumps. Good: 0.1 or less.

### 6.1 Reserve space for media with aspect-ratio

**Impact:** High | **Improves:** CLS | **ID:** `reserve-media-space`

Image containers, video embeds and product galleries with no fixed ratio grow when their content arrives and push everything below them down.

1. Wrap images in a container with aspect-ratio taken from the image (image.aspect_ratio).
2. For a grid, use one ratio for all cards (for example 1 / 1 or 3 / 4) and object-fit: cover.
3. Give iframes and video a fixed aspect-ratio too.

**Before**

```liquid
<div class="card__media">
  {{ card_product.featured_media | image_url: width: 600 | image_tag: loading: 'lazy' }}
</div>
```

**After**

```liquid
<div class="card__media" style="aspect-ratio: {{ card_product.featured_media.aspect_ratio | default: 1 }};">
  {{ card_product.featured_media | image_url: width: 600 | image_tag: loading: 'lazy', widths: '300, 450, 600', sizes: '(min-width: 990px) 25vw, 50vw' }}
</div>
<style>
  .card__media img { width: 100%; height: 100%; object-fit: cover; }
</style>
```

### 6.2 Render announcement bars and banners in Liquid, not with JavaScript

**Impact:** Medium | **Improves:** CLS | **ID:** `no-late-banners`

A bar inserted at the top of the page after load (free shipping, cookie notice, app promotion) shifts the whole page down. Server-rendered or overlaid bars do not.

1. Use a Liquid announcement bar section instead of an app that injects one.
2. Show cookie notices and popups as fixed overlays at the bottom, which do not move content.
3. If content must be added later, reserve its height with min-height.

### 6.3 Reserve height for app blocks such as review stars

**Impact:** Medium | **Improves:** CLS | **ID:** `app-widget-placeholders`

Review stars, "frequently bought together" and upsell widgets usually render empty and fill in after their script loads, shifting the buy buttons.

1. Measure the final height of each widget on mobile and desktop.
2. Wrap the app block in a container with that min-height.
3. Place slow widgets below the add-to-cart button, not above it.

**Before**

```liquid
{%- for block in section.blocks -%}
  {%- case block.type -%}
    {%- when '@app' -%}
      {% render block %}
  {%- endcase -%}
{%- endfor -%}
```

**After**

```liquid
{%- for block in section.blocks -%}
  {%- case block.type -%}
    {%- when '@app' -%}
      <div class="product__app-block" style="min-height: 24px;">
        {% render block %}
      </div>
  {%- endcase -%}
{%- endfor -%}
```

### 6.4 Match fallback font size to the web font

**Impact:** Low | **Improves:** CLS | **ID:** `font-fallback-metrics`

When the web font replaces the fallback, lines can rewrap if the two fonts have different widths. A close fallback, or size-adjust on a local fallback face, keeps text in place.

1. Use the fallback_families that Shopify provides with font_picker fonts.
2. For custom fonts, define a fallback @font-face using local(Arial) with size-adjust tuned to your font.

**Before**

```liquid
{% style %}
  body { font-family: 'Brand', sans-serif; }
{% endstyle %}
```

**After**

```liquid
{% style %}
  @font-face {
    font-family: 'Brand Fallback';
    src: local('Arial');
    size-adjust: 104%;
    ascent-override: 92%;
  }
  body { font-family: 'Brand', 'Brand Fallback', sans-serif; }
{% endstyle %}
```

## INP: Interaction to Next Paint

Keep the main thread free so taps on variant pickers, add to cart and menus respond at once. Good: 200 ms or less.

### 7.1 Break up long JavaScript tasks

**Impact:** High | **Improves:** INP | **ID:** `break-long-tasks`

While a script runs for 200 ms or more, the browser cannot respond to a tap. Long tasks usually come from app scripts and from theme code that does everything at once on load.

1. Record a Performance profile in DevTools and look for tasks marked in red (over 50 ms).
2. Initialise below-the-fold features when they become visible (IntersectionObserver).
3. Yield to the browser between chunks of work so input can be handled in between.

**Before**

```js
document.querySelectorAll('.product-card').forEach(function (card) {
  initSwatches(card);
  initQuickView(card);
  initWishlist(card);
});
```

**After**

```js
function yieldToMain() {
  if (window.scheduler && scheduler.yield) return scheduler.yield();
  return new Promise(function (resolve) { setTimeout(resolve, 0); });
}

async function initCards() {
  for (const card of document.querySelectorAll('.product-card')) {
    initSwatches(card);
    initQuickView(card);
    initWishlist(card);
    await yieldToMain();
  }
}
initCards();
```

### 7.2 Update the cart drawer with bundled section rendering

**Impact:** Medium | **Improves:** INP | **ID:** `cart-bundled-sections`

Reloading the page, or making one request to add and more requests to redraw the cart, makes add to cart feel slow. The Cart API can return re-rendered sections in the same response.

1. POST to cart/add.js with a sections parameter listing the cart drawer and cart icon section ids.
2. Replace the drawer and icon HTML with the returned markup.
3. Disable the button and show a loading state immediately, before the request finishes.

**Before**

```js
form.addEventListener('submit', function () {
  // Classic form post: full page reload to /cart
});
```

**After**

```js
form.addEventListener('submit', async function (event) {
  event.preventDefault();
  button.setAttribute('aria-disabled', 'true');
  const response = await fetch(window.Shopify.routes.root + 'cart/add.js', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      items: [{ id: Number(form.elements.id.value), quantity: 1 }],
      sections: 'cart-drawer,cart-icon-bubble',
    }),
  });
  const data = await response.json();
  document.getElementById('cart-drawer').innerHTML = data.sections['cart-drawer'];
  document.getElementById('cart-icon-bubble').innerHTML = data.sections['cart-icon-bubble'];
  button.removeAttribute('aria-disabled');
});
```

### 7.3 Keep variant changes light

**Impact:** Medium | **Improves:** INP | **ID:** `light-variant-change`

Some themes and apps re-render the whole product section, re-initialise galleries or reload the page on every variant click. Update only what changed: price, availability, media and the URL.

1. Use the Section Rendering API (?section_id=) to fetch only the main product section for the new variant.
2. Update the price and buy button text first, then swap media.
3. Avoid listeners from several apps that all re-render on the same change event.

### 7.4 Use passive listeners and IntersectionObserver instead of scroll handlers

**Impact:** Low | **Improves:** INP | **ID:** `passive-listeners`

Scroll and touch handlers that run on every frame (sticky headers, reveal effects) compete with input. IntersectionObserver tells you when an element is visible without any scroll handler.

1. Search theme JavaScript for addEventListener('scroll' and touchmove.
2. Mark remaining handlers { passive: true }.
3. Replace "is it in view yet?" checks with IntersectionObserver.

**Before**

```js
window.addEventListener('scroll', function () {
  document.querySelectorAll('.reveal').forEach(function (el) {
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-visible');
  });
});
```

**After**

```js
const observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    observer.unobserve(entry.target);
  });
}, { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.reveal').forEach(function (el) { observer.observe(el); });
```

## Liquid render loops

Less work per request: no loops over the whole catalogue, nothing recomputed inside loops.

### 8.1 Never loop over every collection or product

**Impact:** High | **Improves:** TTFB, LCP | **ID:** `avoid-nested-loops`

A loop over collections with an inner loop over their products runs thousands of iterations on every uncached request. Let Shopify do the filtering with an automated collection.

1. Search for "for collection in collections" and "collections.all.products".
2. Create an automated collection (for example "tag is featured") and loop over it with a limit.
3. Use a product_list or collection setting so merchants pick the products in the editor.

**Before**

```liquid
{%- for collection in collections -%}
  {%- for product in collection.products -%}
    {%- if product.tags contains 'featured' -%}
      {% render 'card-product', card_product: product %}
    {%- endif -%}
  {%- endfor -%}
{%- endfor -%}
```

**After**

```liquid
{%- for product in collections['featured'].products limit: 8 -%}
  {% render 'card-product', card_product: product %}
{%- endfor -%}
```

### 8.2 Use built-in objects and filters instead of loops

**Impact:** Medium | **Improves:** TTFB | **ID:** `use-built-in-objects`

Liquid already knows the first available variant, the lowest price and whether a product is on sale. Re-computing them with loops is slower and easy to get wrong.

1. Use product.selected_or_first_available_variant, product.price_min, product.compare_at_price_max.
2. Use the where, map, sum and sort filters on arrays instead of for loops with if inside.

**Before**

```liquid
{%- assign first_available = nil -%}
{%- for variant in product.variants -%}
  {%- if variant.available and first_available == nil -%}
    {%- assign first_available = variant -%}
  {%- endif -%}
{%- endfor -%}
```

**After**

```liquid
{%- assign first_available = product.selected_or_first_available_variant -%}
{%- assign available_variants = product.variants | where: 'available' -%}
```

### 8.3 Move translations and settings lookups out of loops

**Impact:** Medium | **Improves:** TTFB | **ID:** `assign-outside-loops`

Anything that is the same for every item (a translated label, a computed setting, a capture) only needs to run once. Inside a 48-product grid it runs 48 times.

1. Look for assign, capture and the t filter inside for loops and inside card snippets.
2. Compute the value once before the loop and pass it to the snippet as a parameter.

**Before**

```liquid
{%- for product in collection.products -%}
  {%- assign sale_label = 'products.product.on_sale' | t -%}
  {%- assign show_vendor = settings.show_vendor -%}
  {% render 'card', product: product, sale_label: sale_label, show_vendor: show_vendor %}
{%- endfor -%}
```

**After**

```liquid
{%- assign sale_label = 'products.product.on_sale' | t -%}
{%- for product in collection.products -%}
  {% render 'card', product: product, sale_label: sale_label, show_vendor: settings.show_vendor %}
{%- endfor -%}
```

### 8.4 Replace `{% include %}` with `{% render %}`

**Impact:** Medium | **Improves:** TTFB | **ID:** `render-not-include`

include is deprecated: it shares all variables with the parent, which blocks Shopify's rendering optimisations and causes hard-to-find bugs. render has its own scope and receives only the parameters you pass.

1. Search the theme for "{% include" and "include '" inside `{% liquid %}` tags.
2. Change each to render and pass every variable the snippet uses as a parameter.
3. Use render ... for array as item to render a snippet once per element.

**Before**

```liquid
{%- for product in collection.products -%}
  {%- assign card_product = product -%}
  {%- include 'product-card' -%}
{%- endfor -%}
```

**After**

```liquid
{% render 'product-card' for collection.products as card_product %}
```

### 8.5 Paginate collections at 24 to 48 products

**Impact:** Medium | **Improves:** TTFB, LCP | **ID:** `paginate-collections`

Rendering 250 products in one page means 250 cards of Liquid and images. Smaller pages render faster and the grid becomes usable sooner.

1. Set paginate to 24 (or a products_per_page setting between 12 and 48).
2. Offer "Load more" or infinite scroll that fetches the next page with the Section Rendering API.

**Before**

```liquid
{%- paginate collection.products by 250 -%}
  {%- for product in collection.products -%}
    {% render 'card-product', card_product: product %}
  {%- endfor -%}
{%- endpaginate -%}
```

**After**

```liquid
{%- paginate collection.products by section.settings.products_per_page -%}
  {%- for product in collection.products -%}
    {% render 'card-product', card_product: product, lazy_load: true %}
  {%- endfor -%}
  {%- if paginate.next -%}
    <a href="{{ paginate.next.url }}" class="button">Load more</a>
  {%- endif -%}
{%- endpaginate -%}
```

### 8.6 Pick products with settings instead of all_products

**Impact:** Low | **Improves:** TTFB | **ID:** `avoid-all-products`

all_products[handle] looks products up one by one and is limited to 20 unique handles per page. Hard-coded handles also break when a product is renamed.

1. Replace all_products lookups with a product_list setting, a collection, or a product list metafield.

**Before**

```liquid
{%- assign p1 = all_products['lawn-suit-blue'] -%}
{%- assign p2 = all_products['lawn-suit-green'] -%}
{%- assign p3 = all_products['lawn-suit-pink'] -%}
```

**After**

```liquid
{%- for product in section.settings.products -%}
  {% render 'card-product', card_product: product %}
{%- endfor -%}
```

### 8.7 Run Theme Check and profile with Theme Inspector

**Impact:** Medium | **Improves:** TTFB, LCP | **ID:** `theme-check-and-profile`

Theme Check flags many items in this list automatically (parser-blocking scripts, images without dimensions, deprecated tags, large assets). Theme Inspector shows which sections and snippets take the most server time.

1. Install Shopify CLI and run "shopify theme check" in your theme folder.
2. Fix the performance offences first: ParserBlockingJavaScript, ImgWidthAndHeight, AssetSizeJavaScript, RemoteAsset.
3. Install the Shopify Theme Inspector for Chrome extension and profile the home, collection and product pages.

## Preload and resource hints

Tell the browser about the few critical files early. Every extra hint competes with the hero image.

### 9.1 Preload the main stylesheet with stylesheet_tag preload: true

**Impact:** Medium | **Improves:** LCP | **ID:** `preload-critical-css`

stylesheet_tag can send a preload Link header for render-blocking CSS, so the download starts as soon as the response headers arrive.

1. Use preload: true only for the main CSS file loaded in theme.liquid.
2. Do not preload section CSS that is only used further down the page.

**Before**

```liquid
<link rel="stylesheet" href="{{ 'base.css' | asset_url }}">
```

**After**

```liquid
{{ 'base.css' | asset_url | stylesheet_tag: preload: true }}
```

### 9.2 Preconnect only to third-party origins needed in the first screen

**Impact:** Low | **Improves:** LCP | **ID:** `preconnect-critical-origins`

Theme assets and images are served from your own store domain (/cdn/shop/...), so they need no hint. A preconnect helps only for a third-party origin that is used above the fold, and each one costs a connection.

1. Remove dns-prefetch and preconnect hints for origins the page no longer uses.
2. Keep at most two or three preconnects, for origins requested in the first second.

**Before**

```liquid
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="dns-prefetch" href="https://connect.facebook.net">
<link rel="dns-prefetch" href="https://cdn.old-app.example">
```

**After**

```liquid
{%- comment -%} Fonts now come from the Shopify font library and pixels from Customer events: no hints needed. {%- endcomment -%}
<link rel="preconnect" href="https://reviews-widget.example" crossorigin>
```

### 9.3 Keep preloads to two or three files

**Impact:** Low | **Improves:** LCP | **ID:** `limit-preloads`

Preloaded files are fetched with high priority. Preloading fonts, scripts and several images at once means the hero image waits in the same queue.

1. Count rel="preload" tags and preload: true parameters in the page source and response headers.
2. Keep the main CSS, one font and the LCP image. Remove the rest.

## Critical CSS and stylesheets

Small render-blocking CSS for the first screen, the rest loaded where and when it is needed.

### 10.1 Load section CSS inside the section that uses it

**Impact:** Medium | **Improves:** LCP | **ID:** `css-per-section`

One big theme.css with styles for every section blocks rendering on every page, even for sections the page does not have.

1. Split section styles into their own asset files (Dawn: section-*.css and component-*.css).
2. Load each file from the section with stylesheet_tag, or use `{% stylesheet %}` in the section.
3. Keep only base styles (layout, typography, buttons) in the layout file.

**Before**

```liquid
{%- comment -%} layout/theme.liquid {%- endcomment -%}
{{ 'theme.css' | asset_url | stylesheet_tag }}
```

**After**

```liquid
{%- comment -%} layout/theme.liquid {%- endcomment -%}
{{ 'base.css' | asset_url | stylesheet_tag: preload: true }}

{%- comment -%} sections/testimonials.liquid {%- endcomment -%}
{{ 'section-testimonials.css' | asset_url | stylesheet_tag }}
```

### 10.2 Load below-the-fold CSS without blocking rendering

**Impact:** Medium | **Improves:** LCP | **ID:** `non-blocking-css`

CSS for the footer, drawers and popups is not needed to paint the first screen. Loading it with media="print" and switching to all on load keeps it off the critical path.

1. Identify styles used only after interaction or below the fold.
2. Load them with media="print" onload="this.media='all'" and a `<noscript>` fallback.
3. Inline a few lines of critical CSS with `{% style %}` if the first screen depends on them.

**Before**

```liquid
{{ 'component-cart-drawer.css' | asset_url | stylesheet_tag }}
{{ 'component-search.css' | asset_url | stylesheet_tag }}
```

**After**

```liquid
<link rel="stylesheet" href="{{ 'component-cart-drawer.css' | asset_url }}" media="print" onload="this.media='all'">
<link rel="stylesheet" href="{{ 'component-search.css' | asset_url }}" media="print" onload="this.media='all'">
<noscript>
  {{ 'component-cart-drawer.css' | asset_url | stylesheet_tag }}
  {{ 'component-search.css' | asset_url | stylesheet_tag }}
</noscript>
```

### 10.3 Remove CSS from old apps and unused sections

**Impact:** Low | **Improves:** LCP | **ID:** `remove-unused-css`

Old app stylesheets and styles for deleted sections still download and parse on every page.

1. Open DevTools > More tools > Coverage, reload, and sort CSS files by unused bytes.
2. Delete stylesheets of uninstalled apps and rules for sections you removed.
3. Do not chase 100% coverage: styles for other templates are expected to be unused on one page.

---

Built by [Asim Saleem](https://www.asimsaleem.dev). MIT licensed. Not affiliated with Shopify.
