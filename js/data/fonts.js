// Fonts: few files, served from the store, visible text while they load.

export default {
  id: 'fonts',
  title: 'Fonts',
  summary: 'Fewer font files, loaded from Shopify, with text visible while they download.',
  items: [
    {
      id: 'shopify-font-library',
      title: 'Use the Shopify font library instead of Google Fonts links',
      impact: 'medium',
      metrics: ['LCP', 'CLS'],
      why: 'A Google Fonts <link> opens connections to two extra domains and blocks rendering. Fonts picked with a font_picker setting are served from your store with font_face and font_display: swap.',
      steps: [
        'Add font_picker settings (Dawn already has type_header_font and type_body_font).',
        'Output @font-face rules with font_face inside {% style %} in theme.liquid.',
        'Delete the fonts.googleapis.com link and any @import of web fonts in CSS.',
      ],
      lang: 'liquid',
      before: `<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">`,
      after: `{%- assign body_font_bold = settings.type_body_font | font_modify: 'weight', 'bold' -%}
{% style %}
  {{ settings.type_body_font | font_face: font_display: 'swap' }}
  {{ body_font_bold | font_face: font_display: 'swap' }}
  :root {
    --font-body-family: {{ settings.type_body_font.family }}, {{ settings.type_body_font.fallback_families }};
  }
{% endstyle %}`,
    },
    {
      id: 'preload-main-font',
      title: 'Preload only the font used above the fold',
      impact: 'medium',
      metrics: ['LCP', 'CLS'],
      why: 'The browser discovers fonts late, after CSS. Preloading the one font used by the hero heading or body text starts it early. Preloading every weight does the opposite and delays the hero image.',
      steps: [
        'Pick the single font file used in the first screen (usually the body font regular).',
        'Add one preload link with crossorigin (fonts are always fetched in CORS mode).',
        'Do not preload bold, italic or icon fonts.',
      ],
      lang: 'liquid',
      before: `{%- comment -%} No preload, or every weight preloaded {%- endcomment -%}
<link rel="preload" as="font" href="{{ 'font-300.woff2' | asset_url }}" crossorigin>
<link rel="preload" as="font" href="{{ 'font-400.woff2' | asset_url }}" crossorigin>
<link rel="preload" as="font" href="{{ 'font-700.woff2' | asset_url }}" crossorigin>
<link rel="preload" as="font" href="{{ 'font-800.woff2' | asset_url }}" crossorigin>`,
      after: `{%- unless settings.type_body_font.system? -%}
  <link rel="preload" as="font" href="{{ settings.type_body_font | font_url }}" type="font/woff2" crossorigin>
{%- endunless -%}`,
    },
    {
      id: 'limit-font-weights',
      title: 'Keep to two families and four font files or fewer',
      impact: 'medium',
      metrics: ['LCP'],
      why: 'Every weight and style is a separate download. Light, regular, medium, semibold, bold and extra bold in two families is twelve files for small visual differences.',
      steps: [
        'List the weights your CSS really uses (search for font-weight).',
        'Merge near-identical weights (500 into 400, 800 into 700).',
        'Use system fonts for small UI text if the brand allows it.',
      ],
    },
    {
      id: 'font-display-swap',
      title: 'Add font-display: swap to custom @font-face rules',
      impact: 'low',
      metrics: ['LCP', 'CLS'],
      why: 'Without font-display the text stays invisible for up to three seconds on slow connections. Uploaded brand fonts in assets need the rule written by hand.',
      steps: [
        'Find @font-face rules in theme CSS and theme.liquid.',
        'Add font-display: swap and serve WOFF2 only (all current browsers support it).',
        'Choose a fallback font with similar width to limit the shift when the font swaps.',
      ],
      lang: 'liquid',
      before: `{% style %}
  @font-face {
    font-family: 'Brand';
    src: url('{{ 'brand.ttf' | asset_url }}') format('truetype');
  }
{% endstyle %}`,
      after: `{% style %}
  @font-face {
    font-family: 'Brand';
    src: url('{{ 'brand.woff2' | asset_url }}') format('woff2');
    font-weight: 400;
    font-display: swap;
  }
{% endstyle %}`,
    },
  ],
};
