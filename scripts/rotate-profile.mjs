// This script only exchanges the themed artwork. The live README remains the source of its own copy.
import { randomInt } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (name) => readFileSync(new URL(name, root), 'utf8');
const statePath = new URL('assets/themes/state.json', root);
export const catalog = JSON.parse(read('assets/themes/catalog.json'));
const ids = Object.keys(catalog);
const original = 'current';

export function localDate(now) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

// Keep the unfinished bag across missed runs. An empty bag starts a fresh, independent cycle.
export function advance(previous, date, pick = randomInt) {
  if (previous && previous.date >= date) return previous;
  const last = previous?.theme ?? original;
  const remaining = previous?.remaining.filter((key) => ids.includes(key)) ?? [];
  if (!remaining.length) remaining.push(...ids);
  const choices = remaining.filter((key) => key !== last);
  if (!choices.length) throw new Error('The theme list has no alternative to the current artwork.');
  const theme = choices[pick(choices.length)];
  return { date, theme, remaining: remaining.filter((id) => id !== theme) };
}

const art =
  /\b(src|srcset)="\.\/assets\/(?:themes\/[a-z0-9-]+\/)?(bengaluru|hero|(?:sky|jump)-[a-z-]+)\.svg"/g;

export function render(markdown, theme) {
  if (!ids.includes(theme)) throw new Error('Unknown profile theme');
  const prefix = theme === original ? './assets/' : './assets/themes/' + theme + '/';
  const hero = theme === original ? 'bengaluru' : 'hero';
  const files = new Set();
  const result = markdown.replace(art, (_, attr, base) => {
    const name = base === 'bengaluru' || base === 'hero' ? hero : base;
    const path = prefix + name + '.svg';
    if (!existsSync(new URL(path, root))) throw new Error('Missing artwork: ' + path);
    files.add(name);
    return attr + '="' + path + '"';
  });
  if (!files.has(hero) || files.size !== 30) {
    throw new Error('The README artwork set changed. Review the references before rotating.');
  }
  return result.replace(
    /alt="Vrajesh Trivedi — [^"]*"/,
    'alt="Vrajesh Trivedi — ' + catalog[theme].description + '"',
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const previous = existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : null;
  const next = advance(previous, localDate(new Date()));
  const name = catalog[next.theme].name;
  if (previous === next) {
    console.log('Already showing ' + name + ' for ' + next.date + '.');
  } else {
    const markdown = render(read('README.md'), next.theme);
    writeFileSync(new URL('README.md', root), markdown);
    writeFileSync(statePath, JSON.stringify(next, null, 2) + '\n');
    console.log(next.date + ' · ' + name + ' · ' + next.remaining.length + ' left in this cycle');
  }
}
