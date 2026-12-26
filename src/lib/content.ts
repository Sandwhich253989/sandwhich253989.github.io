import { getCollection, type CollectionEntry } from 'astro:content';
import type { ArticleCardData, ContentKind } from '../types/content';
import { readingMinutes } from './reading-time';
import { articleHref, compareNewest, selectFeatured } from './publishing';
export { articleHref, compareNewest };

type PublishedEntry = CollectionEntry<'blog'> | CollectionEntry<'writeups'>;

export async function getPublishedEntries<K extends ContentKind>(kind: K): Promise<CollectionEntry<K>[]> {
  const entries = await getCollection(kind, ({ data }) => !data.draft);
  return entries.sort(compareNewest);
}

const motifs = ['unclaimed', 'takeoff', 'dutybound', 'hero'];

export function getPresentation(entry: PublishedEntry) {
  const { collection, id, data } = entry;
  const key = collection + '/' + id;
  const fallback = [...key].reduce((sum, char) => sum + char.charCodeAt(0), 0) % motifs.length;
  return {
    displayTitle: entry.collection === 'writeups' ? entry.data.machine : data.title,
    displayHeadline: data.displayHeadline,
    deck: data.deck,
    os: entry.collection === 'writeups' ? entry.data.os : undefined,
    artworkUrl: '/art/' + (data.artwork ?? motifs[fallback]) + '.webp',
    transitionName: 'story-' + key.replace(/[^a-zA-Z0-9-]/g, (char) => '_' + char.charCodeAt(0) + '_'),
  };
}

function entryToCard(entry: PublishedEntry): ArticleCardData {
  const { data } = entry;
  return {
    ...getPresentation(entry),
    kind: entry.collection,
    href: articleHref(entry.collection, entry.id),
    title: data.title,
    description: data.description,
    pubDate: data.pubDate,
    tags: data.tags,
    readingMinutes: readingMinutes(entry.body ?? ''),
    label: entry.collection === 'writeups' ? entry.data.machine : (data.tags[0] ?? 'Blog'),
    featured: data.featured,
    cover: data.cover,
    coverAlt: data.coverAlt,
  };
}

export async function getPublishedCards(kind: ContentKind): Promise<ArticleCardData[]> {
  return (await getPublishedEntries(kind)).map(entryToCard);
}

export async function getFeaturedCards(limit = 3): Promise<ArticleCardData[]> {
  if (limit <= 0) return [];
  const [blog, writeups] = await Promise.all([getPublishedEntries('blog'), getPublishedEntries('writeups')]);
  const all = [...blog, ...writeups].sort(compareNewest).map(entryToCard);
  return selectFeatured(all, limit);
}

export async function getFeaturedWriteups(): Promise<ArticleCardData[]> {
  return selectFeatured(await getPublishedCards('writeups'));
}
