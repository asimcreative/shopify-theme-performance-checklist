// Cumulative Layout Shift: content jumping while the page loads.

export default {
  id: 'cls',
  title: 'CLS: Cumulative Layout Shift',
  summary: 'Reserve space for everything that loads late so nothing jumps. Good: 0.1 or less.',
  items: [
    {
      id: 'reserve-media-space',
      title: 'Reserve space for media with aspect-ratio',
      impact: 'high',
      metrics: ['CLS'],
      why: 'Image containers, video embeds and product galleries with no fixed ratio grow when their content arrives and push everything below them down.',
      steps: [
        'Wrap images in a container with aspect-ratio taken from the image (image.aspect_ratio).',
        'For a grid, use one ratio for all cards (for example 1 / 1 or 3 / 4) and object-fit: cover.',
        'Give iframes and video a fixed aspect-ratio too.',
      ],
      lang: 'liquid',
      before: `<div class="card__media">
  {{ card_product.featured_media | image_url: width: 600 | image_tag: loading: 'lazy' }}
</div>`,
      after: `<div class="card__media" style="aspect-ratio: {{ card_product.featured_media.aspect_ratio | default: 1 }};">
  {{ card_product.featured_media | image_url: width: 600 | image_tag: loading: 'lazy', widths: '300, 450, 600', sizes: '(min-width: 990px) 25vw, 50vw' }}
</div>
<style>
  .card__media img { width: 100%; height: 100%; object-fit: cover; }
</style>`,
    },
    {
      id: 'no-late-banners',
      title: 'Render announcement bars and banners in Liquid, not with JavaScript',
      impact: 'medium',
      metrics: ['CLS'],
      why: 'A bar inserted at the top of the page after load (free shipping, cookie notice, app promotion) shifts the whole page down. Server-rendered or overlaid bars do not.',
      steps: [
        'Use a Liquid announcement bar section instead of an app that injects one.',
        'Show cookie notices and popups as fixed overlays at the bottom, which do not move content.',
        'If content must be added later, reserve its height with min-height.',
      ],
    },
    {
      id: 'app-widget-placeholders',
      title: 'Reserve height for app blocks such as review stars',
      impact: 'medium',
      metrics: ['CLS'],
      why: 'Review stars, "frequently bought together" and upsell widgets usually render empty and fill in after their script loads, shifting the buy buttons.',
      steps: [
        'Measure the final height of each widget on mobile and desktop.',
        'Wrap the app block in a container with that min-height.',
        'Place slow widgets below the add-to-cart button, not above it.',
      ],
      lang: 'liquid',
      before: `{%- for block in section.blocks -%}
  {%- case block.type -%}
    {%- when '@app' -%}
      {% render block %}
  {%- endcase -%}
{%- endfor -%}`,
      after: `{%- for block in section.blocks -%}
  {%- case block.type -%}
    {%- when '@app' -%}
      <div class="product__app-block" style="min-height: 24px;">
        {% render block %}
      </div>
  {%- endcase -%}
{%- endfor -%}`,
    },
    {
      id: 'font-fallback-metrics',
      title: 'Match fallback font size to the web font',
      impact: 'low',
      metrics: ['CLS'],
      why: 'When the web font replaces the fallback, lines can rewrap if the two fonts have different widths. A close fallback, or size-adjust on a local fallback face, keeps text in place.',
      steps: [
        'Use the fallback_families that Shopify provides with font_picker fonts.',
        'For custom fonts, define a fallback @font-face using local(Arial) with size-adjust tuned to your font.',
      ],
      lang: 'liquid',
      before: `{% style %}
  body { font-family: 'Brand', sans-serif; }
{% endstyle %}`,
      after: `{% style %}
  @font-face {
    font-family: 'Brand Fallback';
    src: local('Arial');
    size-adjust: 104%;
    ascent-override: 92%;
  }
  body { font-family: 'Brand', 'Brand Fallback', sans-serif; }
{% endstyle %}`,
    },
  ],
};
