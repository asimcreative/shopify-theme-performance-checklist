// Scoring for the interactive checklist. Pure functions, no DOM, so the
// same code runs in the browser and in the tests.
//
// Item status: 'done', 'na' (not applicable) or missing (to do).
// Each item is worth its impact weight; "not applicable" items are left out
// of both sides, so a store without a slideshow is not penalised for it.

export const STATUSES = new Set(['done', 'na']);

/**
 * @param {Array<{id: string, category: string, impact: string}>} items
 * @param {Record<string, 'done'|'na'>} state
 * @param {Record<string, number>} weights
 */
export function computeScore(items, state, weights) {
  const byCategory = {};
  let earned = 0;
  let possible = 0;
  let done = 0;
  let applicable = 0;

  for (const item of items) {
    const weight = weights[item.impact] ?? 1;
    const status = state[item.id];
    const cat = (byCategory[item.category] ??= { done: 0, applicable: 0, total: 0, earned: 0, possible: 0, percent: null });
    cat.total += 1;
    if (status === 'na') continue;
    cat.applicable += 1;
    cat.possible += weight;
    applicable += 1;
    possible += weight;
    if (status === 'done') {
      cat.done += 1;
      cat.earned += weight;
      done += 1;
      earned += weight;
    }
  }
  for (const cat of Object.values(byCategory)) {
    cat.percent = cat.possible ? Math.round((cat.earned / cat.possible) * 100) : null;
  }
  return {
    score: possible ? Math.round((earned / possible) * 100) : null,
    earned,
    possible,
    done,
    applicable,
    total: items.length,
    byCategory,
  };
}

/** Letter grade and a short verdict for a 0-100 score (null = nothing to score). */
export function grade(score) {
  if (score === null || score === undefined) return { letter: '-', label: 'Nothing to score yet' };
  if (score >= 90) return { letter: 'A', label: 'Excellent: keep measuring after every change' };
  if (score >= 75) return { letter: 'B', label: 'Good: a few high-impact items left' };
  if (score >= 50) return { letter: 'C', label: 'Getting there: start with the high-impact items' };
  if (score >= 25) return { letter: 'D', label: 'Plenty to gain: images and apps first' };
  return { letter: 'E', label: 'Just starting: pick three high-impact items today' };
}

/** The open items with the highest impact, in checklist order. */
export function nextSteps(items, state, weights, limit = 3) {
  return items
    .filter((item) => !state[item.id])
    .map((item, index) => ({ item, index, weight: weights[item.impact] ?? 1 }))
    .sort((a, b) => b.weight - a.weight || a.index - b.index)
    .slice(0, limit)
    .map(({ item }) => item);
}
