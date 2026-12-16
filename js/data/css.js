// Critical CSS and CSS size: render the first screen without waiting for everything.

export default {
  id: 'css',
  title: 'Critical CSS and stylesheets',
  summary: 'Small render-blocking CSS for the first screen, the rest loaded where and when it is needed.',
  items: [
    {
      id: 'css-per-section',
      title: 'Load section CSS inside the section that uses it',
      impact: 'medium',
      metrics: ['LCP'],
      why: 'One big theme.css with styles for every section blocks rendering on every page, even for sections the page does not have.',
      steps: [
        'Split section styles into their own asset files (Dawn: section-*.css and component-*.css).',
        'Load each file from the section with stylesheet_tag, or use {% stylesheet %} in the section.',
        'Keep only base styles (layout, typography, buttons) in the layout file.',
      ],
      lang: 'liquid',
      before: `{%- comment -%} layout/theme.liquid {%- endcomment -%}
{{ 'theme.css' | asset_url | stylesheet_tag }}`,
      after: `{%- comment -%} layout/theme.liquid {%- endcomment -%}
{{ 'base.css' | asset_url | stylesheet_tag: preload: true }}

{%- comment -%} sections/testimonials.liquid {%- endcomment -%}
{{ 'section-testimonials.css' | asset_url | stylesheet_tag }}`,
    },
    {
      id: 'non-blocking-css',
      title: 'Load below-the-fold CSS without blocking rendering',
      impact: 'medium',
      metrics: ['LCP'],
      why: 'CSS for the footer, drawers and popups is not needed to paint the first screen. Loading it with media="print" and switching to all on load keeps it off the critical path.',
      steps: [
        'Identify styles used only after interaction or below the fold.',
        'Load them with media="print" onload="this.media=\'all\'" and a <noscript> fallback.',
        'Inline a few lines of critical CSS with {% style %} if the first screen depends on them.',
      ],
      lang: 'liquid',
      before: `{{ 'component-cart-drawer.css' | asset_url | stylesheet_tag }}
{{ 'component-search.css' | asset_url | stylesheet_tag }}`,
      after: `<link rel="stylesheet" href="{{ 'component-cart-drawer.css' | asset_url }}" media="print" onload="this.media='all'">
<link rel="stylesheet" href="{{ 'component-search.css' | asset_url }}" media="print" onload="this.media='all'">
<noscript>
  {{ 'component-cart-drawer.css' | asset_url | stylesheet_tag }}
  {{ 'component-search.css' | asset_url | stylesheet_tag }}
</noscript>`,
    },
    {
      id: 'remove-unused-css',
      title: 'Remove CSS from old apps and unused sections',
      impact: 'low',
      metrics: ['LCP'],
      why: 'Old app stylesheets and styles for deleted sections still download and parse on every page.',
      steps: [
        'Open DevTools > More tools > Coverage, reload, and sort CSS files by unused bytes.',
        'Delete stylesheets of uninstalled apps and rules for sections you removed.',
        'Do not chase 100% coverage: styles for other templates are expected to be unused on one page.',
      ],
    },
  ],
};
