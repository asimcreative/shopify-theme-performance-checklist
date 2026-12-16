// Largest Contentful Paint: how fast the main content appears.

export default {
  id: 'lcp',
  title: 'LCP: Largest Contentful Paint',
  summary: 'Make the hero image or heading the first thing the browser fetches and paints. Good: 2.5 s or less.',
  items: [
    {
      id: 'preload-hero-image',
      title: 'Preload the hero image with image_tag preload: true',
      impact: 'high',
      metrics: ['LCP'],
      why: 'image_tag can send a preload Link header for the image, so the browser starts the download before it has parsed the HTML. Use it only for the image that is actually the LCP element.',
      steps: [
        'Find the LCP element in PageSpeed Insights (Diagnostics > Largest Contentful Paint element).',
        'If it is an image in the first section, pass preload: true together with fetchpriority high.',
        'Preload at most one image per page.',
      ],
      lang: 'liquid',
      before: `{{ section.settings.image | image_url: width: 2000 | image_tag: sizes: '100vw' }}`,
      after: `{%- liquid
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
}}`,
    },
    {
      id: 'no-autoplay-hero-slider',
      title: 'Avoid a heavy slideshow as the first section',
      impact: 'medium',
      metrics: ['LCP', 'CLS'],
      why: 'Hero sliders load several large images and a slider script before the first slide is stable. A single image or a static banner is faster and usually converts as well.',
      steps: [
        'Replace the slideshow with one image banner if you can.',
        'If you keep it, make only the first slide eager and every other slide lazy.',
        'Turn off autoplay: it also hurts accessibility.',
      ],
      lang: 'liquid',
      before: `{%- for block in section.blocks -%}
  {{ block.settings.image | image_url: width: 2400 | image_tag: loading: 'eager' }}
{%- endfor -%}`,
      after: `{%- for block in section.blocks -%}
  {%- if forloop.first and section.index == 1 -%}
    {{ block.settings.image | image_url: width: 1500 | image_tag: loading: 'eager', fetchpriority: 'high', widths: '750, 1100, 1500', sizes: '100vw' }}
  {%- else -%}
    {{ block.settings.image | image_url: width: 1500 | image_tag: loading: 'lazy', widths: '750, 1100, 1500', sizes: '100vw' }}
  {%- endif -%}
{%- endfor -%}`,
    },
    {
      id: 'no-hidden-hero-animation',
      title: 'Do not hide the hero behind a fade-in animation',
      impact: 'medium',
      metrics: ['LCP'],
      why: 'Text or images that start at opacity: 0 and wait for JavaScript to animate them in are not painted until the script runs, which pushes LCP back by a second or more.',
      steps: [
        'Remove "reveal on scroll" classes from the first section.',
        'Keep animations for elements below the fold, and only under prefers-reduced-motion: no-preference.',
      ],
      lang: 'liquid',
      before: `<h1 class="hero__title animate--fade-in" style="opacity: 0;">{{ section.settings.heading }}</h1>`,
      after: `<h1 class="hero__title{% if section.index > 1 %} scroll-trigger animate--fade-in{% endif %}">
  {{ section.settings.heading | escape }}
</h1>`,
    },
    {
      id: 'fast-server-response',
      title: 'Keep server rendering fast (TTFB)',
      impact: 'medium',
      metrics: ['TTFB', 'LCP'],
      why: 'Shopify caches pages, but Liquid still runs on cache misses, for logged-in customers and for every cart change. Slow Liquid delays the first byte and everything after it.',
      steps: [
        'Profile pages with the Shopify Theme Inspector for Chrome extension to find slow sections and snippets.',
        'Fix the expensive loops listed in the Liquid section of this checklist.',
        'Remove sections that are hidden on every device but still rendered.',
      ],
    },
  ],
};
