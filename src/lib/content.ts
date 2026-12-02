import {
  getCollection,
  type CollectionEntry,
  type CollectionKey,
} from 'astro:content';

export async function published<C extends CollectionKey>(collection: C) {
  return (await getCollection(collection, ({ data }) => !data.draft)).sort(
    (a, b) =>
      b.data.published.getTime() - a.data.published.getTime() ||
      a.id.localeCompare(b.id),
  );
}

export function related(
  entries: CollectionEntry<'projects'>[],
  current: CollectionEntry<'projects'>,
  topics: (entry: CollectionEntry<'projects'>) => string[],
) {
  const terms = new Set(topics(current));
  const score = (entry: CollectionEntry<'projects'>) =>
    topics(entry).filter((term) => terms.has(term)).length;
  return entries
    .filter(({ id }) => id !== current.id)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 2);
}

export const formatDate = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeZone: 'UTC',
}).format;

export function readingTime(body = '') {
  const words = body
    .replace(/<[^>]+>/g, ' ')
    .match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu);
  return Math.max(1, Math.ceil((words?.length ?? 0) / 200));
}
