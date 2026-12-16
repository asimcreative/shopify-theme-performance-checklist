// The checklist, one module per category. Used by the preview page
// (index.html), the Markdown build (CHECKLIST.md) and the tests.

import images from './data/images.js';
import fonts from './data/fonts.js';
import apps from './data/apps.js';
import lcp from './data/lcp.js';
import cls from './data/cls.js';
import inp from './data/inp.js';
import liquid from './data/liquid.js';
import preload from './data/preload.js';
import css from './data/css.js';
import measure from './data/measure.js';

/** Weight of each impact level in the score. */
export const IMPACT_WEIGHTS = { high: 3, medium: 2, low: 1 };

/** Metrics an item can improve, with the "good" threshold. */
export const METRICS = {
  LCP: { name: 'Largest Contentful Paint', good: '2.5 s or less' },
  CLS: { name: 'Cumulative Layout Shift', good: '0.1 or less' },
  INP: { name: 'Interaction to Next Paint', good: '200 ms or less' },
  TTFB: { name: 'Time to First Byte', good: '0.8 s or less' },
};

export const categories = [measure, images, fonts, apps, lcp, cls, inp, liquid, preload, css];

/** Every item with its category id, in display order. */
export const items = categories.flatMap((category) =>
  category.items.map((item) => ({ ...item, category: category.id })),
);
