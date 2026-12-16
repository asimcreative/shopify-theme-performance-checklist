#!/usr/bin/env node
// Builds CHECKLIST.md from the data in js/data/*.js, so the Markdown version
// and the interactive page never drift apart.
//
//   npm run build

import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { categories, IMPACT_WEIGHTS, METRICS } from '../js/checklist-data.js';

const LIVE = 'https://asimcreative.github.io/shopify-theme-performance-checklist/';
const IMPACT_LABEL = { high: 'High', medium: 'Medium', low: 'Low' };

/** GitHub-style heading anchor. */
export function slugify(text) {
  return text.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
}

/** Wraps HTML tags and Liquid tags in backticks so Markdown shows them as code. */
export function inline(text) {
  return text.replace(/<\/?[a-z][^>]*>|\{%-?[^%]*-?%\}/g, (m) => '`' + m + '`');
}

function fence(code, lang) {
  return ['```' + lang, code, '```'].join('\n');
}

export function buildMarkdown() {
  const total = categories.reduce((n, c) => n + c.items.length, 0);
  const out = [];
  out.push('# Shopify Theme Performance Checklist');
  out.push('');
  out.push('<!-- Built from js/data/*.js with `npm run build`. Edit the data files, not this file. -->');
  out.push('');
  out.push(
    `${total} practical fixes for a faster Shopify theme, grouped by area, each with why it matters, the steps, and before/after Liquid where code is involved. ` +
      `Use the [interactive checklist](${LIVE}) to tick items off and get a score; your progress stays in your browser.`,
  );
  out.push('');
  out.push('## Core Web Vitals targets');
  out.push('');
  out.push('| Metric | Name | Good |');
  out.push('| --- | --- | --- |');
  for (const [key, metric] of Object.entries(METRICS)) out.push(`| ${key} | ${metric.name} | ${metric.good} |`);
  out.push('');
  out.push(
    `Impact weights used by the score: ${Object.entries(IMPACT_WEIGHTS)
      .map(([k, v]) => `${IMPACT_LABEL[k].toLowerCase()} = ${v}`)
      .join(', ')}. Items marked "not applicable" are left out of the score.`,
  );
  out.push('');
  out.push('## Contents');
  out.push('');
  for (const category of categories) {
    out.push(`- [${category.title}](#${slugify(category.title)}) (${category.items.length})`);
  }

  categories.forEach((category, ci) => {
    out.push('');
    out.push(`## ${category.title}`);
    out.push('');
    out.push(category.summary);
    category.items.forEach((item, ii) => {
      out.push('');
      out.push(`### ${ci + 1}.${ii + 1} ${inline(item.title)}`);
      out.push('');
      out.push(`**Impact:** ${IMPACT_LABEL[item.impact]} | **Improves:** ${item.metrics.join(', ')} | **ID:** \`${item.id}\``);
      out.push('');
      out.push(inline(item.why));
      out.push('');
      item.steps.forEach((step, si) => out.push(`${si + 1}. ${inline(step)}`));
      if (item.before) {
        out.push('');
        out.push('**Before**');
        out.push('');
        out.push(fence(item.before, item.lang));
        out.push('');
        out.push('**After**');
        out.push('');
        out.push(fence(item.after, item.lang));
      }
    });
  });
  out.push('');
  out.push('---');
  out.push('');
  out.push('Built by [Asim Saleem](https://www.asimsaleem.dev). MIT licensed. Not affiliated with Shopify.');
  return out.join('\n') + '\n';
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const target = fileURLToPath(new URL('../CHECKLIST.md', import.meta.url));
  await writeFile(target, buildMarkdown());
  console.log('Wrote CHECKLIST.md');
}
