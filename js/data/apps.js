// Apps and third-party scripts: the most common reason a fast theme is slow.

export default {
  id: 'apps',
  title: 'Apps and third-party scripts',
  summary: 'Remove what you do not use, and load the rest after the page is usable.',
  items: [
    {
      id: 'remove-unused-apps',
      title: 'Uninstall unused apps and delete their leftover code',
      impact: 'high',
      metrics: ['LCP', 'INP'],
      why: 'Many apps add snippets, script tags or theme.liquid edits that stay after you uninstall the app. Each one can load JavaScript and CSS on every page.',
      steps: [
        'List installed apps (Settings > Apps and sales channels) and uninstall the ones you no longer use.',
        'In the code editor, search theme.liquid, snippets and sections for the app\'s name, render calls and external script URLs.',
        'Delete leftover snippets and the lines that render them. Duplicate the theme first so you can compare.',
        'In the browser DevTools Network tab, filter by "JS" and check every third-party domain is one you still need.',
      ],
      lang: 'liquid',
      before: `{%- comment -%} layout/theme.liquid, years after the apps were removed {%- endcomment -%}
{% render 'old-countdown-app' %}
{% render 'old-reviews-app-head' %}
<script src="https://cdn.old-popup-app.example/loader.js"></script>`,
      after: `{%- comment -%} Removed: old countdown, reviews and popup app code (uninstalled apps) {%- endcomment -%}`,
    },
    {
      id: 'app-embeds',
      title: 'Turn off app embeds you do not use',
      impact: 'medium',
      metrics: ['LCP', 'INP'],
      why: 'Apps built on theme app extensions load through App embeds. An enabled embed loads its script on every page even if you never configured the app.',
      steps: [
        'Open the theme editor > App embeds (the puzzle icon in the left bar).',
        'Turn off every embed you do not actively use.',
        'Prefer apps that use app blocks, so their code loads only on templates where you add the block.',
      ],
    },
    {
      id: 'defer-theme-scripts',
      title: 'Load theme scripts with defer',
      impact: 'high',
      metrics: ['LCP', 'INP'],
      why: 'A plain <script src> in the <head> stops HTML parsing until the file is downloaded and run. defer downloads in parallel and runs after parsing, in order.',
      steps: [
        'Find script tags in theme.liquid and sections without defer, async or type="module".',
        'Add defer to theme scripts. Scripts with type="module" are deferred already.',
        'Move inline scripts that depend on them into DOMContentLoaded handlers or into the deferred file.',
      ],
      lang: 'liquid',
      before: `<head>
  <script src="{{ 'vendor.js' | asset_url }}"></script>
  <script src="{{ 'theme.js' | asset_url }}"></script>
</head>`,
      after: `<head>
  <script src="{{ 'vendor.js' | asset_url }}" defer="defer"></script>
  <script src="{{ 'theme.js' | asset_url }}" defer="defer"></script>
</head>`,
    },
    {
      id: 'lazy-chat-widgets',
      title: 'Load chat and popup widgets on first interaction',
      impact: 'medium',
      metrics: ['INP', 'LCP'],
      why: 'Chat bubbles, spin-to-win popups and review carousels are rarely needed in the first seconds but can add 300 KB or more of JavaScript to every page view.',
      steps: [
        'Remove the widget\'s script tag from theme.liquid (or turn off its app embed if the app allows custom loading).',
        'Insert the script after the first scroll, tap or key press, with a timeout as a fallback.',
        'A simple WhatsApp link (https://wa.me/) needs no script at all.',
      ],
      lang: 'liquid',
      before: `<script src="https://widget.chat-provider.example/widget.js"></script>`,
      after: `<script>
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
</script>`,
    },
    {
      id: 'pixels-customer-events',
      title: 'Move tracking pixels to Customer events',
      impact: 'medium',
      metrics: ['INP', 'LCP'],
      why: 'Pixels pasted into theme.liquid run on the main thread before your page is ready. Shopify\'s Customer events (web pixels) and the official sales channel apps run tracking in a sandbox and work on checkout too.',
      steps: [
        'Connect Meta, Google and TikTok through their Shopify sales channel apps where possible.',
        'For other tags, add a custom pixel under Settings > Customer events.',
        'Remove the old script tags from theme.liquid, then confirm events arrive in each platform\'s test tool.',
      ],
    },
    {
      id: 'drop-heavy-libraries',
      title: 'Drop jQuery and large libraries used for small jobs',
      impact: 'medium',
      metrics: ['INP', 'LCP'],
      why: 'Older themes and apps load jQuery, sliders and animation libraries for a toggle or a carousel. Modern themes such as Dawn use small vanilla JavaScript custom elements instead.',
      steps: [
        'List the libraries loaded on the home and product pages in DevTools > Network.',
        'Replace small uses with native code: <details> for accordions, CSS scroll-snap for carousels, <dialog> for modals.',
        'If an app depends on jQuery, ask the developer for a version without it, or replace the app.',
      ],
      lang: 'liquid',
      before: `<script src="{{ 'jquery.min.js' | asset_url }}"></script>
<script src="{{ 'slick.min.js' | asset_url }}"></script>
<div class="js-accordion">...</div>`,
      after: `<details class="accordion">
  <summary>{{ block.settings.heading | escape }}</summary>
  <div class="rte">{{ block.settings.content }}</div>
</details>`,
    },
  ],
};
