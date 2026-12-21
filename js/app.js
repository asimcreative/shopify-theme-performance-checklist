// Interactive checklist: renders the data, keeps the score up to date and
// saves progress in localStorage. No dependencies.

import { categories, items, IMPACT_WEIGHTS, METRICS } from './checklist-data.js';
import { computeScore, grade, nextSteps } from './score.js';
import { exportState, importState, loadState, saveState } from './storage.js';
import { highlight } from './highlight.js';

const RING_LENGTH = 2 * Math.PI * 52;
const IMPACT_LABEL = { high: 'High impact', medium: 'Medium impact', low: 'Low impact' };
const validIds = new Set(items.map((item) => item.id));
const byId = new Map(items.map((item) => [item.id, item]));

const $ = (selector) => document.querySelector(selector);

function storage() {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

let state = loadState(storage(), validIds);
let lastAnnounced = null;

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'text') node.textContent = value;
    else if (key === 'className') node.className = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of [].concat(children)) {
    if (child) node.append(child);
  }
  return node;
}

function codeBlock(kind, code, lang, id) {
  const pre = el('pre', { tabindex: '0', 'aria-label': `${kind} code` });
  const codeEl = el('code', { className: `language-${lang}` });
  codeEl.innerHTML = highlight(code, lang); // highlight() escapes the code first
  pre.append(codeEl);
  return el('div', { className: 'code-block' }, [
    el('div', { className: `code-head is-${kind.toLowerCase()}` }, [
      el('span', { text: kind }),
      el('button', { type: 'button', className: 'copy', 'data-copy': `${id}:${kind.toLowerCase()}`, text: 'Copy' }),
    ]),
    pre,
  ]);
}

function renderItem(item) {
  const checkId = `check-${item.id}`;
  const searchText = [item.title, item.why, ...item.steps, item.before ?? '', item.after ?? '', item.metrics.join(' '), item.id]
    .join(' ')
    .toLowerCase();

  const body = el('div', { className: 'item-body' }, [
    el('p', { text: item.why }),
    el('ol', {}, item.steps.map((step) => el('li', { text: step }))),
    item.before
      ? el('div', { className: 'code-pair' }, [
          codeBlock('Before', item.before, item.lang, item.id),
          codeBlock('After', item.after, item.lang, item.id),
        ])
      : null,
  ]);

  const li = el('li', { className: 'item', id: `item-${item.id}`, 'data-id': item.id, 'data-impact': item.impact }, [
    el('div', { className: 'item-head' }, [
      el('input', { type: 'checkbox', className: 'item-check', id: checkId, 'data-id': item.id }),
      el('label', { className: 'item-title', for: checkId, text: item.title }),
    ]),
    el('div', { className: 'item-meta' }, [
      el('span', { className: `badge badge-${item.impact}`, text: IMPACT_LABEL[item.impact] }),
      ...item.metrics.map((metric) => el('abbr', { className: 'badge badge-metric', title: METRICS[metric].name, text: metric })),
      el('button', { type: 'button', className: 'na-toggle', 'data-na': item.id, 'aria-pressed': 'false', text: 'Not applicable' }),
    ]),
    el('details', { className: 'item-details' }, [el('summary', { text: 'Why and how' }), body]),
  ]);
  li.dataset.search = searchText;
  return li;
}

function renderGroups() {
  const groups = $('#groups');
  groups.textContent = '';
  for (const category of categories) {
    const list = el('ul', { className: 'items', role: 'list' });
    for (const item of category.items) list.append(renderItem({ ...item, category: category.id }));
    groups.append(
      el('section', { className: 'group', id: `cat-${category.id}`, 'aria-labelledby': `cat-${category.id}-title` }, [
        el('h3', { className: 'group-title', id: `cat-${category.id}-title`, text: category.title }),
        el('p', { className: 'group-summary', text: category.summary }),
        list,
      ]),
    );
  }
}

function renderPanel(result) {
  const { score } = result;
  const g = grade(score);
  $('#score-number').textContent = score === null ? '-' : String(score);
  $('#score-grade').textContent = `Grade ${g.letter}`;
  $('#score-label').textContent = g.label;
  const na = result.total - result.applicable;
  $('#score-count').textContent =
    `${result.done} of ${result.applicable} done` + (na ? `, ${na} not applicable` : '');
  const ring = $('#ring-fill');
  ring.style.strokeDashoffset = String(RING_LENGTH * (1 - (score ?? 0) / 100));
  ring.classList.toggle('is-empty', !score);

  const bars = $('#bars');
  bars.textContent = '';
  for (const category of categories) {
    const cat = result.byCategory[category.id];
    const fill = el('span', { className: 'bar-fill' });
    fill.style.width = `${cat.percent ?? 0}%`;
    bars.append(
      el('li', {}, [
        el('a', { className: 'bar-link', href: `#cat-${category.id}` }, [
          el('span', { className: 'bar-head' }, [
            el('span', { className: 'bar-name', text: category.title.replace(/:.*/, '') }),
            el('span', { className: 'bar-value', text: `${cat.done}/${cat.applicable}` }),
          ]),
          el('span', { className: 'bar-track', 'aria-hidden': 'true' }, [fill]),
        ]),
      ]),
    );
  }

  const next = $('#next');
  next.textContent = '';
  const steps = nextSteps(items, state, IMPACT_WEIGHTS, 3);
  if (steps.length === 0) {
    next.append(el('li', { className: 'next-done', text: 'Nothing left. Measure again and keep an eye on new apps.' }));
  }
  for (const item of steps) {
    next.append(el('li', {}, [el('a', { href: `#item-${item.id}`, 'data-open': item.id, text: item.title })]));
  }

  if (lastAnnounced !== null && lastAnnounced !== score) {
    $('#score-status').textContent = `Score ${score ?? 'not available'}, grade ${g.letter}.`;
  }
  lastAnnounced = score;
}

function syncItems() {
  for (const li of document.querySelectorAll('.item')) {
    const status = state[li.dataset.id];
    li.classList.toggle('is-done', status === 'done');
    li.classList.toggle('is-na', status === 'na');
    const check = li.querySelector('.item-check');
    check.checked = status === 'done';
    check.disabled = status === 'na';
    li.querySelector('.na-toggle').setAttribute('aria-pressed', String(status === 'na'));
  }
}

function clearFilters() {
  $('#search').value = '';
  $('#status-filter').value = 'all';
  $('#impact-filter').value = 'all';
  applyFilters();
}

function applyFilters() {
  const query = $('#search').value.trim().toLowerCase();
  const terms = query ? query.split(/\s+/) : [];
  const status = $('#status-filter').value;
  const impact = $('#impact-filter').value;
  const focused = document.activeElement;
  let shown = 0;
  for (const li of document.querySelectorAll('.item')) {
    const itemStatus = state[li.dataset.id] ?? 'todo';
    const visible =
      terms.every((term) => li.dataset.search.includes(term)) &&
      (status === 'all' || status === itemStatus) &&
      (impact === 'all' || impact === li.dataset.impact);
    li.hidden = !visible;
    if (visible) shown += 1;
  }
  for (const group of document.querySelectorAll('.group')) {
    group.hidden = !group.querySelector('.item:not([hidden])');
  }
  const filtered = terms.length || status !== 'all' || impact !== 'all';
  $('#result-count').textContent = filtered ? `${shown} of ${items.length} items shown` : `${items.length} items`;
  let empty = $('#no-results');
  if (shown === 0 && !empty) {
    empty = el('p', { className: 'empty', id: 'no-results', text: 'No items match. Clear the search or filters.' });
    $('#groups').append(empty);
  } else if (shown > 0 && empty) {
    empty.remove();
  }
  keepFocus(focused);
}

/**
 * Ticking an item can make the current filter hide it. Without this the
 * keyboard focus is lost and Tab starts again at the top of the page.
 */
function keepFocus(focused) {
  const item = focused?.closest('.item');
  if (!item?.hidden) return;
  const all = [...document.querySelectorAll('.item')];
  const at = all.indexOf(item);
  const next = all.slice(at).find((li) => !li.hidden) ?? all.slice(0, at).findLast((li) => !li.hidden);
  const control = focused.matches('.na-toggle') ? '.na-toggle' : '.item-check';
  (next?.querySelector(control) ?? $('#status-filter')).focus();
}

function update({ save = true } = {}) {
  if (save && !saveState(storage(), state)) toast('Progress could not be saved in this browser.');
  syncItems();
  renderPanel(computeScore(items, state, IMPACT_WEIGHTS));
  applyFilters();
}

let toastTimer;
function toast(message) {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('is-visible'), 2600);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = el('textarea', { readonly: true, className: 'visually-hidden' });
    area.value = text;
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

function openItem(id) {
  const li = document.getElementById(`item-${id}`);
  if (!li) return;
  if (li.hidden) clearFilters();
  li.querySelector('details').open = true;
  li.scrollIntoView({ block: 'start' });
  li.querySelector('.item-check').focus({ preventScroll: true });
}

function bindEvents() {
  const groups = $('#groups');
  groups.addEventListener('change', (event) => {
    const check = event.target.closest('.item-check');
    if (!check) return;
    if (check.checked) state[check.dataset.id] = 'done';
    else delete state[check.dataset.id];
    update();
  });

  groups.addEventListener('click', async (event) => {
    const na = event.target.closest('[data-na]');
    if (na) {
      const id = na.dataset.na;
      if (state[id] === 'na') delete state[id];
      else state[id] = 'na';
      update();
      return;
    }
    const copy = event.target.closest('[data-copy]');
    if (copy) {
      const [id, side] = copy.dataset.copy.split(':');
      const ok = await copyText(byId.get(id)[side]);
      toast(ok ? `${side === 'after' ? 'After' : 'Before'} code copied.` : 'Copy failed. Select the code and copy it manually.');
    }
  });

  // A link to an area hidden by the search or filters would lead nowhere.
  $('#bars').addEventListener('click', (event) => {
    const link = event.target.closest('.bar-link');
    if (link && document.querySelector(link.getAttribute('href')).hidden) clearFilters();
  });

  $('#next').addEventListener('click', (event) => {
    const link = event.target.closest('[data-open]');
    if (!link) return;
    event.preventDefault();
    history.replaceState(null, '', `#item-${link.dataset.open}`);
    openItem(link.dataset.open);
  });

  let searchTimer;
  $('#search').addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applyFilters, 120);
  });
  $('#status-filter').addEventListener('change', applyFilters);
  $('#impact-filter').addEventListener('change', applyFilters);

  $('#export').addEventListener('click', () => {
    const blob = new Blob([exportState(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = el('a', { href: url, download: `shopify-speed-checklist-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Progress exported.');
  });

  $('#import').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      state = importState(await file.text(), validIds);
      update();
      toast(`Imported progress: ${Object.keys(state).length} items.`);
    } catch (error) {
      toast(error.message);
    }
  });

  $('#reset').addEventListener('click', () => {
    if (!Object.keys(state).length) return toast('Nothing to reset.');
    if (!window.confirm('Clear all ticks and "not applicable" marks?')) return;
    state = {};
    update();
    toast('Progress cleared.');
  });

  const themeToggle = $('#theme-toggle');
  const syncThemeLabel = () => {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  };
  syncThemeLabel();
  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('stpc-theme', next);
    } catch {
      // Theme still switches for this visit.
    }
    syncThemeLabel();
  });

  // Keep several open tabs in sync.
  window.addEventListener('storage', (event) => {
    if (event.key && event.key.startsWith('stpc-progress')) {
      state = loadState(storage(), validIds);
      update({ save: false });
    }
  });
}

renderGroups();
bindEvents();
update({ save: false });

const hash = decodeURIComponent(location.hash.slice(1));
if (hash.startsWith('item-')) openItem(hash.slice(5));
