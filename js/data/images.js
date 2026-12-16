// Images: usually the biggest bytes on a Shopify page and the LCP element.

export default {
  id: 'images',
  title: 'Images',
  summary: 'Serve the right size in a modern format, load the hero first and everything else later.',
  items: [
    {
      id: 'responsive-images',
      title: 'Use image_url and image_tag with widths and sizes',
      impact: 'high',
      metrics: ['LCP'],
      why: 'img_url and "master" images send the same large file to every phone. image_url with image_tag outputs a srcset, width and height, and Shopify serves WebP or AVIF when the browser supports it.',
      steps: [
        'Search the theme for img_url, "master" and hard-coded <img src=...> tags.',
        'Replace them with image_url (largest width you need) piped into image_tag.',
        'Give widths a range that matches your layout and sizes the real rendered width (e.g. 50vw on a two-column product page).',
      ],
      lang: 'liquid',
      before: `<img src="{{ product.featured_image | img_url: 'master' }}" alt="{{ product.title }}">`,
      after: `{{ product.featured_image
  | image_url: width: 1500
  | image_tag:
    widths: '360, 540, 720, 990, 1500',
    sizes: '(min-width: 990px) 50vw, 100vw',
    loading: 'lazy'
}}`,
    },
    {
      id: 'lazy-below-fold',
      title: 'Lazy load below the fold, never the hero',
      impact: 'high',
      metrics: ['LCP'],
      why: 'loading="lazy" on the first visible image delays the Largest Contentful Paint. No lazy loading at all wastes bandwidth on images nobody scrolls to.',
      steps: [
        'Use section.index to know whether a section is first on the page.',
        'First section: loading eager and fetchpriority high. Every other section: loading lazy.',
        'On collection grids, make only the first row eager (forloop.index <= 2 on mobile, <= 4 on desktop).',
      ],
      lang: 'liquid',
      before: `{{ section.settings.image | image_url: width: 2000 | image_tag: loading: 'lazy' }}`,
      after: `{%- liquid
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
}}`,
    },
    {
      id: 'image-dimensions',
      title: 'Give every image a width and height',
      impact: 'high',
      metrics: ['CLS'],
      why: 'Without dimensions the browser does not know how much space to keep, so text jumps when the image arrives. image_tag adds width and height automatically; hand-written <img> tags need them too.',
      steps: [
        'Prefer image_tag, which adds width and height for you.',
        'For a hand-written <img>, compute height from image.aspect_ratio.',
        'For CSS-sized containers, set aspect-ratio so the box is reserved before the image loads.',
      ],
      lang: 'liquid',
      before: `<img src="{{ image | image_url: width: 600 }}" alt="">`,
      after: `<img
  src="{{ image | image_url: width: 600 }}"
  width="600"
  height="{{ 600 | divided_by: image.aspect_ratio | round }}"
  alt="{{ image.alt | escape }}"
  loading="lazy">`,
    },
    {
      id: 'upload-size',
      title: 'Upload images at sensible sizes',
      impact: 'medium',
      metrics: ['LCP'],
      why: 'Shopify resizes and converts images on its CDN, but a 6000px, 12 MB PNG still slows uploads, the admin and the first resize. Photos saved as PNG are many times larger than JPEG.',
      steps: [
        'Export product photos as JPEG (or WebP) at about 2048 to 3000px on the long side.',
        'Keep PNG for logos and graphics with transparency; use SVG for logos where possible.',
        'Use the same aspect ratio for all product images so grids stay even.',
      ],
    },
    {
      id: 'hero-not-background',
      title: 'Use an <img> for the hero, not a CSS background',
      impact: 'medium',
      metrics: ['LCP'],
      why: 'The browser finds <img> tags early with its preload scanner, but a background-image only after CSS is parsed. Backgrounds also cannot use srcset, so phones download the desktop file.',
      steps: [
        'Replace inline background-image styles in hero and banner sections with image_tag.',
        'Use object-fit: cover on the image to keep the same look.',
      ],
      lang: 'liquid',
      before: `<div class="hero" style="background-image: url({{ section.settings.image | image_url: width: 3000 }});">
  <h1>{{ section.settings.heading }}</h1>
</div>`,
      after: `<div class="hero">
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
</style>`,
    },
    {
      id: 'video-facade',
      title: 'Show a thumbnail instead of loading a YouTube iframe',
      impact: 'medium',
      metrics: ['LCP', 'INP'],
      why: 'Each YouTube embed loads several hundred KB of JavaScript before anyone presses play. A thumbnail with a play button costs one small image.',
      steps: [
        'Render a button with the video thumbnail and a play icon.',
        'On click, replace the button with the iframe (autoplay=1) using a few lines of JavaScript.',
        'For Shopify-hosted video, use video_tag with preload none and a poster image.',
      ],
      lang: 'liquid',
      before: `<iframe src="https://www.youtube.com/embed/{{ section.settings.video.id }}" width="560" height="315" allowfullscreen></iframe>`,
      after: `<button type="button" class="video-facade" data-youtube-id="{{ section.settings.video.id }}" aria-label="Play video">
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
</script>`,
    },
    {
      id: 'svg-icons',
      title: 'Inline SVG icons instead of icon fonts',
      impact: 'low',
      metrics: ['LCP', 'CLS'],
      why: 'An icon font loads a whole font file (and often a third-party stylesheet) for a handful of icons, and icons flash or shift while it loads.',
      steps: [
        'Save the icons you use as SVG files in assets or snippets.',
        'Output them with inline_asset_content or a render snippet.',
        'Remove the icon font stylesheet from theme.liquid.',
      ],
      lang: 'liquid',
      before: `<link rel="stylesheet" href="https://cdn.example.com/icon-font/all.min.css">
<i class="icon icon-cart"></i>`,
      after: `<span class="icon" aria-hidden="true">{{ 'icon-cart.svg' | inline_asset_content }}</span>`,
    },
  ],
};
