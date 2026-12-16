// Interaction to Next Paint: how quickly the page responds to taps and clicks.

export default {
  id: 'inp',
  title: 'INP: Interaction to Next Paint',
  summary: 'Keep the main thread free so taps on variant pickers, add to cart and menus respond at once. Good: 200 ms or less.',
  items: [
    {
      id: 'break-long-tasks',
      title: 'Break up long JavaScript tasks',
      impact: 'high',
      metrics: ['INP'],
      why: 'While a script runs for 200 ms or more, the browser cannot respond to a tap. Long tasks usually come from app scripts and from theme code that does everything at once on load.',
      steps: [
        'Record a Performance profile in DevTools and look for tasks marked in red (over 50 ms).',
        'Initialise below-the-fold features when they become visible (IntersectionObserver).',
        'Yield to the browser between chunks of work so input can be handled in between.',
      ],
      lang: 'js',
      before: `document.querySelectorAll('.product-card').forEach(function (card) {
  initSwatches(card);
  initQuickView(card);
  initWishlist(card);
});`,
      after: `function yieldToMain() {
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
initCards();`,
    },
    {
      id: 'cart-bundled-sections',
      title: 'Update the cart drawer with bundled section rendering',
      impact: 'medium',
      metrics: ['INP'],
      why: 'Reloading the page, or making one request to add and more requests to redraw the cart, makes add to cart feel slow. The Cart API can return re-rendered sections in the same response.',
      steps: [
        'POST to cart/add.js with a sections parameter listing the cart drawer and cart icon section ids.',
        'Replace the drawer and icon HTML with the returned markup.',
        'Disable the button and show a loading state immediately, before the request finishes.',
      ],
      lang: 'js',
      before: `form.addEventListener('submit', function () {
  // Classic form post: full page reload to /cart
});`,
      after: `form.addEventListener('submit', async function (event) {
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
});`,
    },
    {
      id: 'light-variant-change',
      title: 'Keep variant changes light',
      impact: 'medium',
      metrics: ['INP'],
      why: 'Some themes and apps re-render the whole product section, re-initialise galleries or reload the page on every variant click. Update only what changed: price, availability, media and the URL.',
      steps: [
        'Use the Section Rendering API (?section_id=) to fetch only the main product section for the new variant.',
        'Update the price and buy button text first, then swap media.',
        'Avoid listeners from several apps that all re-render on the same change event.',
      ],
    },
    {
      id: 'passive-listeners',
      title: 'Use passive listeners and IntersectionObserver instead of scroll handlers',
      impact: 'low',
      metrics: ['INP'],
      why: 'Scroll and touch handlers that run on every frame (sticky headers, reveal effects) compete with input. IntersectionObserver tells you when an element is visible without any scroll handler.',
      steps: [
        'Search theme JavaScript for addEventListener(\'scroll\' and touchmove.',
        'Mark remaining handlers { passive: true }.',
        'Replace "is it in view yet?" checks with IntersectionObserver.',
      ],
      lang: 'js',
      before: `window.addEventListener('scroll', function () {
  document.querySelectorAll('.reveal').forEach(function (el) {
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-visible');
  });
});`,
      after: `const observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    observer.unobserve(entry.target);
  });
}, { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.reveal').forEach(function (el) { observer.observe(el); });`,
    },
  ],
};
