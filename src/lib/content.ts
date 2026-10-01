import { getCollection, type CollectionEntry } from 'astro:content';
import type { ArticleCardData, ContentKind } from '../types/content';
import { readingMinutes } from './reading-time';

type PublishedEntry = CollectionEntry<'blog'> | CollectionEntry<'writeups'>;

export function compareNewest(a: { data: { pubDate: Date }; id: string }, b: { data: { pubDate: Date }; id: string }): number {
  return b.data.pubDate.getTime() - a.data.pubDate.getTime() || a.id.localeCompare(b.id);
}

export function articleHref(kind: ContentKind, id: string): string {
  return `/${kind}/${id.split('/').map(encodeURIComponent).join('/')}/`;
}

export async function getPublishedEntries<K extends ContentKind>(kind: K): Promise<CollectionEntry<K>[]> {
  const entries = await getCollection(kind, ({ data }) => !data.draft);
  return entries.sort(compareNewest);
}

function entryToCard(entry: PublishedEntry): ArticleCardData {
  const { data } = entry;
  return {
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
  const featured = all.filter((card) => card.featured);
  return (featured.length ? featured : all).slice(0, limit);
}
