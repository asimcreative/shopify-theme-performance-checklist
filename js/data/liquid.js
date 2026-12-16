// Liquid: server rendering time, mostly lost in loops.

export default {
  id: 'liquid',
  title: 'Liquid render loops',
  summary: 'Less work per request: no loops over the whole catalogue, nothing recomputed inside loops.',
  items: [
    {
      id: 'avoid-nested-loops',
      title: 'Never loop over every collection or product',
      impact: 'high',
      metrics: ['TTFB', 'LCP'],
      why: 'A loop over collections with an inner loop over their products runs thousands of iterations on every uncached request. Let Shopify do the filtering with an automated collection.',
      steps: [
        'Search for "for collection in collections" and "collections.all.products".',
        'Create an automated collection (for example "tag is featured") and loop over it with a limit.',
        'Use a product_list or collection setting so merchants pick the products in the editor.',
      ],
      lang: 'liquid',
      before: `{%- for collection in collections -%}
  {%- for product in collection.products -%}
    {%- if product.tags contains 'featured' -%}
      {% render 'card-product', card_product: product %}
    {%- endif -%}
  {%- endfor -%}
{%- endfor -%}`,
      after: `{%- for product in collections['featured'].products limit: 8 -%}
  {% render 'card-product', card_product: product %}
{%- endfor -%}`,
    },
    {
      id: 'use-built-in-objects',
      title: 'Use built-in objects and filters instead of loops',
      impact: 'medium',
      metrics: ['TTFB'],
      why: 'Liquid already knows the first available variant, the lowest price and whether a product is on sale. Re-computing them with loops is slower and easy to get wrong.',
      steps: [
        'Use product.selected_or_first_available_variant, product.price_min, product.compare_at_price_max.',
        'Use the where, map, sum and sort filters on arrays instead of for loops with if inside.',
      ],
      lang: 'liquid',
      before: `{%- assign first_available = nil -%}
{%- for variant in product.variants -%}
  {%- if variant.available and first_available == nil -%}
    {%- assign first_available = variant -%}
  {%- endif -%}
{%- endfor -%}`,
      after: `{%- assign first_available = product.selected_or_first_available_variant -%}
{%- assign available_variants = product.variants | where: 'available' -%}`,
    },
    {
      id: 'assign-outside-loops',
      title: 'Move translations and settings lookups out of loops',
      impact: 'medium',
      metrics: ['TTFB'],
      why: 'Anything that is the same for every item (a translated label, a computed setting, a capture) only needs to run once. Inside a 48-product grid it runs 48 times.',
      steps: [
        'Look for assign, capture and the t filter inside for loops and inside card snippets.',
        'Compute the value once before the loop and pass it to the snippet as a parameter.',
      ],
      lang: 'liquid',
      before: `{%- for product in collection.products -%}
  {%- assign sale_label = 'products.product.on_sale' | t -%}
  {%- assign show_vendor = settings.show_vendor -%}
  {% render 'card', product: product, sale_label: sale_label, show_vendor: show_vendor %}
{%- endfor -%}`,
      after: `{%- assign sale_label = 'products.product.on_sale' | t -%}
{%- for product in collection.products -%}
  {% render 'card', product: product, sale_label: sale_label, show_vendor: settings.show_vendor %}
{%- endfor -%}`,
    },
    {
      id: 'render-not-include',
      title: 'Replace {% include %} with {% render %}',
      impact: 'medium',
      metrics: ['TTFB'],
      why: 'include is deprecated: it shares all variables with the parent, which blocks Shopify\'s rendering optimisations and causes hard-to-find bugs. render has its own scope and receives only the parameters you pass.',
      steps: [
        'Search the theme for "{% include" and "include \'" inside {% liquid %} tags.',
        'Change each to render and pass every variable the snippet uses as a parameter.',
        'Use render ... for array as item to render a snippet once per element.',
      ],
      lang: 'liquid',
      before: `{%- for product in collection.products -%}
  {%- assign card_product = product -%}
  {%- include 'product-card' -%}
{%- endfor -%}`,
      after: `{% render 'product-card' for collection.products as card_product %}`,
    },
    {
      id: 'paginate-collections',
      title: 'Paginate collections at 24 to 48 products',
      impact: 'medium',
      metrics: ['TTFB', 'LCP'],
      why: 'Rendering 250 products in one page means 250 cards of Liquid and images. Smaller pages render faster and the grid becomes usable sooner.',
      steps: [
        'Set paginate to 24 (or a products_per_page setting between 12 and 48).',
        'Offer "Load more" or infinite scroll that fetches the next page with the Section Rendering API.',
      ],
      lang: 'liquid',
      before: `{%- paginate collection.products by 250 -%}
  {%- for product in collection.products -%}
    {% render 'card-product', card_product: product %}
  {%- endfor -%}
{%- endpaginate -%}`,
      after: `{%- paginate collection.products by section.settings.products_per_page -%}
  {%- for product in collection.products -%}
    {% render 'card-product', card_product: product, lazy_load: true %}
  {%- endfor -%}
  {%- if paginate.next -%}
    <a href="{{ paginate.next.url }}" class="button">Load more</a>
  {%- endif -%}
{%- endpaginate -%}`,
    },
    {
      id: 'avoid-all-products',
      title: 'Pick products with settings instead of all_products',
      impact: 'low',
      metrics: ['TTFB'],
      why: 'all_products[handle] looks products up one by one and is limited to 20 unique handles per page. Hard-coded handles also break when a product is renamed.',
      steps: [
        'Replace all_products lookups with a product_list setting, a collection, or a product list metafield.',
      ],
      lang: 'liquid',
      before: `{%- assign p1 = all_products['lawn-suit-blue'] -%}
{%- assign p2 = all_products['lawn-suit-green'] -%}
{%- assign p3 = all_products['lawn-suit-pink'] -%}`,
      after: `{%- for product in section.settings.products -%}
  {% render 'card-product', card_product: product %}
{%- endfor -%}`,
    },
    {
      id: 'theme-check-and-profile',
      title: 'Run Theme Check and profile with Theme Inspector',
      impact: 'medium',
      metrics: ['TTFB', 'LCP'],
      why: 'Theme Check flags many items in this list automatically (parser-blocking scripts, images without dimensions, deprecated tags, large assets). Theme Inspector shows which sections and snippets take the most server time.',
      steps: [
        'Install Shopify CLI and run "shopify theme check" in your theme folder.',
        'Fix the performance offences first: ParserBlockingJavaScript, ImgWidthAndHeight, AssetSizeJavaScript, RemoteAsset.',
        'Install the Shopify Theme Inspector for Chrome extension and profile the home, collection and product pages.',
      ],
    },
  ],
};
