import assert from 'node:assert/strict';
import { test } from 'node:test';
import { articleHref, compareNewest, selectFeatured } from '../../src/lib/publishing.ts';
import { readingMinutes } from '../../src/lib/reading-time.ts';

test('nested slugs encode each path component once', () => {
  assert.equal(articleHref('blog', 'café/new post'), '/blog/caf%C3%A9/new%20post/');
  assert.equal(articleHref('writeups', 'unclaimed'), '/writeups/unclaimed/');
});

test('newest entries first, with deterministic order for ties', () => {
  const entries = ['b', 'a', 'z'].map((id, i) => ({ id, data: { pubDate: new Date(i === 2 ? 2 : 1) } }));
  assert.deepEqual(entries.sort(compareNewest).map(entry => entry.id), ['z', 'a', 'b']);
});

test('featured selection is bounded, preserves publication order and never pads a partial selection', () => {
  const cards = [false, true, true, true, true].map((featured, id) => ({ id, featured }));
  assert.deepEqual(selectFeatured(cards), cards.slice(1, 4));
  assert.deepEqual(selectFeatured(cards.slice(0, 2)), [cards[1]]);
  assert.deepEqual(selectFeatured(cards, 0), []);
});

test('newest published entries fill the fallback only if none are featured', () => {
  const cards = Array.from({ length: 5 }, (_, id) => ({ id, featured: false }));
  assert.deepEqual(selectFeatured(cards), cards.slice(0, 3));
  assert.deepEqual(selectFeatured([]), []);
});

test('reading time counts prose and excludes fenced code', () => {
  const paragraph = 'word '.repeat(225);
  assert.equal(readingMinutes(paragraph + '\n~~~js\n' + paragraph + '\n~~~'), 1);
  assert.equal(readingMinutes(paragraph + 'end'), 2);
});
