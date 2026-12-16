// Preload and resource hints: start the right downloads early, and only those.

export default {
  id: 'preload',
  title: 'Preload and resource hints',
  summary: 'Tell the browser about the few critical files early. Every extra hint competes with the hero image.',
  items: [
    {
      id: 'preload-critical-css',
      title: 'Preload the main stylesheet with stylesheet_tag preload: true',
      impact: 'medium',
      metrics: ['LCP'],
      why: 'stylesheet_tag can send a preload Link header for render-blocking CSS, so the download starts as soon as the response headers arrive.',
      steps: [
        'Use preload: true only for the main CSS file loaded in theme.liquid.',
        'Do not preload section CSS that is only used further down the page.',
      ],
      lang: 'liquid',
      before: `<link rel="stylesheet" href="{{ 'base.css' | asset_url }}">`,
      after: `{{ 'base.css' | asset_url | stylesheet_tag: preload: true }}`,
    },
    {
      id: 'preconnect-critical-origins',
      title: 'Preconnect only to third-party origins needed in the first screen',
      impact: 'low',
      metrics: ['LCP'],
      why: 'Theme assets and images are served from your own store domain (/cdn/shop/...), so they need no hint. A preconnect helps only for a third-party origin that is used above the fold, and each one costs a connection.',
      steps: [
        'Remove dns-prefetch and preconnect hints for origins the page no longer uses.',
        'Keep at most two or three preconnects, for origins requested in the first second.',
      ],
      lang: 'liquid',
      before: `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="dns-prefetch" href="https://connect.facebook.net">
<link rel="dns-prefetch" href="https://cdn.old-app.example">`,
      after: `{%- comment -%} Fonts now come from the Shopify font library and pixels from Customer events: no hints needed. {%- endcomment -%}
<link rel="preconnect" href="https://reviews-widget.example" crossorigin>`,
    },
    {
      id: 'limit-preloads',
      title: 'Keep preloads to two or three files',
      impact: 'low',
      metrics: ['LCP'],
      why: 'Preloaded files are fetched with high priority. Preloading fonts, scripts and several images at once means the hero image waits in the same queue.',
      steps: [
        'Count rel="preload" tags and preload: true parameters in the page source and response headers.',
        'Keep the main CSS, one font and the LCP image. Remove the rest.',
      ],
    },
  ],
};
