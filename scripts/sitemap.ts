/**
 * Writes public/sitemap.xml: the site's public pages and every card.
 * Run after adding cards: npx tsx scripts/sitemap.ts
 */
import fs from 'node:fs';

import { ARTICLES } from '../src/content/articles';
import { CARDS } from '../src/content/cards';
import { lifeLessons } from '../src/content/life';

const SITE = 'https://limba-romana.com';
const pages: [path: string, priority: string][] = [
  ['/', '1.0'],
  ['/learn', '0.9'],
  ['/cards', '0.8'],
  ['/blog', '0.9'],
  ...ARTICLES.map((a): [string, string] => [`/blog/${a.slug}`, '0.9']),
  ['/course', '0.9'],
  ...lifeLessons().map((l): [string, string] => [`/course/${l.id}`, '0.8']),
  ['/citizenship', '0.8'],
  ['/premium', '0.6'],
  ['/words', '0.5'],
  ['/privacy', '0.2'],
  ...CARDS.map((c): [string, string] => [`/card/${c.id}`, '0.5']),
];
const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  pages.map(([p, pr]) => `  <url><loc>${SITE}${p}</loc><priority>${pr}</priority></url>`).join('\n') +
  '\n</urlset>\n';
fs.writeFileSync('public/sitemap.xml', xml);
console.log('public/sitemap.xml', pages.length, 'pages');
