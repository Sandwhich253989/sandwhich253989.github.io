import type { CollectionEntry } from 'astro:content';
import type { ContentKind } from '../types/content';
import { getPublishedEntries } from './content';

export async function getAdjacentPosts<K extends ContentKind>(
  collection: K,
  currentId: string,
): Promise<{ prev: CollectionEntry<K> | null; next: CollectionEntry<K> | null }> {
  const entries = await getPublishedEntries(collection);
  const currentIndex = entries.findIndex((entry) => entry.id === currentId);
  if (currentIndex === -1) return { prev: null, next: null };
  return {
    prev: entries[currentIndex + 1] ?? null,
    next: entries[currentIndex - 1] ?? null,
  };
}
