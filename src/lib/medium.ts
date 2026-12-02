import Parser from 'rss-parser';
import { readingTime } from './content';

const FEED_URL = 'https://medium.com/feed/@makarandhinge';
const CACHE_TTL = 60 * 60 * 1000;

interface MediumItemFields {
  contentEncoded?: string;
  contentEncodedSnippet?: string;
}

export interface MediumArticle {
  title: string;
  url: string;
  publishedAt: string | null;
  description: string;
  category: string;
  tags: string[];
  readingMinutes: number;
}

const parser = new Parser<Record<string, unknown>, MediumItemFields>({
  timeout: 10_000,
  headers: { Accept: 'application/rss+xml, application/xml;q=0.9' },
  customFields: {
    item: [
      ['content:encoded', 'contentEncoded'],
      ['content:encodedSnippet', 'contentEncodedSnippet'],
    ],
  },
});

let cachedArticles: MediumArticle[] | undefined;
let cacheExpiresAt = 0;
let pendingFetch: Promise<MediumArticle[]> | undefined;

function cleanText(value = '') {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function excerpt(value: string) {
  const text = cleanText(value);
  const limit = 240;
  if (text.length <= limit) return text;
  const candidate = text.slice(0, limit - 1);
  const boundary = candidate.lastIndexOf(' ');
  return candidate.slice(0, boundary > 160 ? boundary : candidate.length) + '…';
}

function displayLabel(value: string) {
  return value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part[0]!.toUpperCase() + part.slice(1))
    .join(' ');
}

async function fetchArticles(): Promise<MediumArticle[]> {
  const response = await fetch(FEED_URL, {
    headers: { Accept: 'application/rss+xml, application/xml;q=0.9' },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`Medium RSS returned HTTP ${response.status}`);
  }

  const feed = await parser.parseString(await response.text());
  return feed.items
    .flatMap((item): MediumArticle[] => {
      const title = cleanText(item.title);
      let url: URL;
      try {
        url = new URL(item.link ?? '');
      } catch {
        return [];
      }
      if (!title || url.protocol !== 'https:') return [];

      const parsedDate = Date.parse(item.isoDate ?? item.pubDate ?? '');
      const publishedAt = Number.isFinite(parsedDate)
        ? new Date(parsedDate).toISOString()
        : null;
      const categories = (item.categories ?? []).map(cleanText).filter(Boolean);
      const content = item.contentEncoded ?? item.content ?? '';
      const descriptionSource =
        item.contentEncodedSnippet ?? item.contentSnippet ?? content;

      return [
        {
          title,
          url: url.href,
          publishedAt,
          description: excerpt(descriptionSource),
          category: categories[0] ? displayLabel(categories[0]) : 'Article',
          tags: categories.map(displayLabel),
          readingMinutes: readingTime(content),
        },
      ];
    })
    .sort((a, b) => {
      if (!a.publishedAt)
        return b.publishedAt ? 1 : a.title.localeCompare(b.title);
      if (!b.publishedAt) return -1;
      return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
    });
}

/** Fetches Medium once per build/runtime process and shares the result for an hour. */
export function getMediumArticles(): Promise<MediumArticle[]> {
  if (cachedArticles && Date.now() < cacheExpiresAt) {
    return Promise.resolve(cachedArticles);
  }
  if (pendingFetch) return pendingFetch;

  pendingFetch = fetchArticles()
    .then((articles) => {
      cachedArticles = articles;
      cacheExpiresAt = Date.now() + CACHE_TTL;
      return articles;
    })
    .catch((error: unknown) => {
      console.error(
        '[medium] Unable to load the RSS feed:',
        error instanceof Error ? error.message : error,
      );
      cachedArticles = [];
      cacheExpiresAt = Date.now() + 60_000;
      return cachedArticles;
    })
    .finally(() => {
      pendingFetch = undefined;
    });

  return pendingFetch;
}
