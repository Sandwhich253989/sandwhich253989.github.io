import rss from '@astrojs/rss';
import { siteIdentity } from '../config/site';
import type { APIRoute } from 'astro';
import { articleHref, getPublishedEntries } from '../lib/content';

export const GET: APIRoute = async ({ site }) => {
  const [blog, writeups] = await Promise.all([getPublishedEntries('blog'), getPublishedEntries('writeups')]);
  const entries = [...blog, ...writeups].sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
  const base = site ?? new URL(import.meta.env.SITE_URL || 'http://localhost:4321');

  return rss({
    title: siteIdentity.name,
    description: siteIdentity.description,
    site: base,
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.pubDate,
      link: new URL(articleHref(entry.collection, entry.id), base).href,
      categories: entry.data.tags,
    })),
  });
};
