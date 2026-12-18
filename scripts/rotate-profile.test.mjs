import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { advance, catalog, localDate, render } from './rotate-profile.mjs';

const ids = Object.keys(catalog);
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

test('India midnight changes the local day across New Year', () => {
  assert.equal(localDate(new Date('2026-12-31T18:29:59Z')), '2026-12-31');
  assert.equal(localDate(new Date('2026-12-31T18:30:00Z')), '2027-01-01');
});

test('every theme appears once per cycle, without repeats at the boundary', () => {
  let state;
  let day = 0;
  for (let cycle = 0; cycle < 100; cycle++) {
    const seen = new Set();
    for (let i = 0; i < ids.length; i++) {
      const date = localDate(new Date(Date.UTC(2026, 0, ++day)));
      const next = advance(state, date, (count) => (day * 31 + i) % count);
      assert.notEqual(next.theme, state?.theme ?? 'current');
      assert.equal(advance(next, date), next);
      assert.equal(next.remaining.length, ids.length - i - 1);
      seen.add(next.theme);
      state = next;
    }
    assert.deepEqual(seen, new Set(ids));
  }
});

test('delayed and missed runs do not skip a design or roll the date back', () => {
  const a = advance(null, '2026-12-19', () => 0);
  const b = advance(a, '2026-12-23', () => 0);
  assert.equal(b.remaining.length, ids.length - 2);
  assert.equal(advance(b, '2026-12-21'), b);
});

test('all themes preserve the original markup, links, demos and future edits', () => {
  const original = render(readme, 'current') + '\nAn edit added after setup.\n';
  for (const id of ids) {
    const themed = render(original, id);
    assert.equal(render(themed, 'current'), original);
    assert.equal(render(themed, id), themed);
    const count = (themed.match(/(?:src|srcset)="[^"]+\.svg"/g) || []).length;
    assert.equal(count, 48);
    if (id !== 'current')
      assert.equal(themed.split('./assets/themes/' + id + '/').length - 1, count);
  }
  assert.throws(() => render('No artwork', 'current'), /artwork set/);
  assert.throws(() => render(original, 'unregistered'), /Unknown/);
});
