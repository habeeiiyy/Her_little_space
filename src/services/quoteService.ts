import { CURATED_QUOTES } from '../data/curatedQuotes';
import type { QuoteItem, QuoteSourcePreference } from '../types';
import { selectNextUnseenItem } from '../utils/nonRepeating';

export const QUOTESLATE_RANDOM_URL =
  'https://quoteslate.vercel.app/api/quotes/random';

export const RANDOM_API_QUOTES_URL = 'https://randomapi.dev/api/quotes';

export const DUMMYJSON_QUOTES_URL = 'https://dummyjson.com/quotes/random/10';

const RANDOM_API_ALLOWED_TAGS = new Set([
  'wisdom',
  'life',
  'courage',
  'work',
  'happiness',
  'time',
  'truth',
  'change',
  'success',
  'nature',
  'love',
  'art',
  'any',
]);

export interface QuoteQueryOptions {
  tag?: string;
  maxLength?: number | null;
  author?: string;
  sourcePreference?: QuoteSourcePreference;
}

interface RawQuoteSlateEntry {
  id?: number | string;
  quote?: string;
  author?: string;
  tags?: unknown;
}

interface RawRandomApiEntry {
  text?: string;
  author?: string;
  tags?: unknown;
}

interface RawRandomApiResponse {
  data?: unknown;
}

interface RawDummyJsonEntry {
  id?: number | string;
  quote?: string;
  author?: string;
}

/**
 * Computes a deterministic hex ID for quote sources that do not emit numeric IDs
 * so non-repeating sessionStorage tracking survives refreshes reliably.
 */
function hashQuoteContent(text: string, author: string): string {
  const input = `${text.trim()}::${author.trim()}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function normalizeQuoteSlateEntry(
  raw: RawQuoteSlateEntry,
): QuoteItem | null {
  if (!raw || typeof raw.quote !== 'string' || !raw.quote.trim()) {
    return null;
  }
  if (raw.id === undefined || raw.id === null) {
    return null;
  }
  const tags = Array.isArray(raw.tags)
    ? raw.tags.filter((tag): tag is string => typeof tag === 'string')
    : [];

  return {
    id: `qs-${String(raw.id)}`,
    quote: raw.quote.trim(),
    author:
      typeof raw.author === 'string' && raw.author.trim()
        ? raw.author.trim()
        : 'Unknown',
    tags,
    source: 'quoteslate',
  };
}

function normalizeRandomApiEntry(raw: RawRandomApiEntry): QuoteItem | null {
  if (!raw || typeof raw.text !== 'string' || !raw.text.trim()) {
    return null;
  }
  const text = raw.text.trim();
  const author =
    typeof raw.author === 'string' && raw.author.trim()
      ? raw.author.trim()
      : 'Unknown';
  const tags = Array.isArray(raw.tags)
    ? raw.tags.filter((tag): tag is string => typeof tag === 'string')
    : [];

  return {
    id: `rapi-${hashQuoteContent(text, author)}`,
    quote: text,
    author,
    tags,
    source: 'randomapi',
  };
}

function normalizeDummyJsonEntry(raw: RawDummyJsonEntry): QuoteItem | null {
  if (!raw || typeof raw.quote !== 'string' || !raw.quote.trim()) {
    return null;
  }
  if (raw.id === undefined || raw.id === null) {
    return null;
  }
  return {
    id: `dj-${String(raw.id)}`,
    quote: raw.quote.trim(),
    author:
      typeof raw.author === 'string' && raw.author.trim()
        ? raw.author.trim()
        : 'Unknown',
    tags: [],
    source: 'quoteslate',
  };
}

function mapTagForRandomApi(tag?: string): string {
  if (!tag || tag === 'all') return 'any';
  const normalized = tag.trim().toLowerCase();
  if (RANDOM_API_ALLOWED_TAGS.has(normalized)) {
    return normalized;
  }
  if (normalized === 'peace' || normalized === 'mindfulness') {
    return 'wisdom';
  }
  return 'love';
}

async function fetchQuoteSlateBatch(
  options: QuoteQueryOptions,
  timeoutMs = 3500,
): Promise<QuoteItem[]> {
  const maxLength =
    options.maxLength && options.maxLength >= 40
      ? Math.min(options.maxLength, 400)
      : 220;

  const params = new URLSearchParams({
    count: '12',
    minLength: '30',
    maxLength: String(maxLength),
  });
  if (options.tag && options.tag !== 'all') {
    params.set('tags', options.tag);
  }
  if (options.author?.trim()) {
    params.set('author', options.author.trim());
  }

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(
      `${QUOTESLATE_RANDOM_URL}?${params.toString()}`,
      { signal: controller.signal },
    );
    if (!response.ok) {
      return [];
    }
    const payload: unknown = await response.json();
    const rawList = Array.isArray(payload) ? payload : [payload];
    return rawList
      .map((entry) => normalizeQuoteSlateEntry(entry as RawQuoteSlateEntry))
      .filter((item): item is QuoteItem => item !== null);
  } catch {
    return [];
  } finally {
    clearTimeout(timeoutHandle);
  }
}

async function fetchRandomApiBatch(
  options: QuoteQueryOptions,
  timeoutMs = 3500,
): Promise<QuoteItem[]> {
  const params = new URLSearchParams({
    count: '15',
    tag: mapTagForRandomApi(options.tag),
  });

  if (options.maxLength && options.maxLength >= 20) {
    params.set(
      'maxLength',
      String(Math.min(Math.max(options.maxLength, 20), 500)),
    );
  }
  if (options.author?.trim()) {
    params.set('author', options.author.trim());
  }

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(
      `${RANDOM_API_QUOTES_URL}?${params.toString()}`,
      { signal: controller.signal },
    );
    if (!response.ok) {
      return [];
    }
    const payload = (await response.json()) as RawRandomApiResponse;
    const rawList = Array.isArray(payload?.data) ? payload.data : [];
    return rawList
      .map((entry) => normalizeRandomApiEntry(entry as RawRandomApiEntry))
      .filter((item): item is QuoteItem => item !== null);
  } catch {
    return [];
  } finally {
    clearTimeout(timeoutHandle);
  }
}

async function fetchDummyJsonBatch(
  options: QuoteQueryOptions,
  timeoutMs = 3500,
): Promise<QuoteItem[]> {
  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(DUMMYJSON_QUOTES_URL, {
      signal: controller.signal,
    });
    if (!response.ok) {
      return [];
    }
    const payload: unknown = await response.json();
    const rawList = Array.isArray(payload) ? payload : [payload];
    const normalized = rawList
      .map((entry) => normalizeDummyJsonEntry(entry as RawDummyJsonEntry))
      .filter((item): item is QuoteItem => item !== null);

    const authorQuery = options.author?.trim().toLowerCase() ?? '';
    const maxLen = options.maxLength ?? null;
    return normalized.filter((q) => {
      const matchesAuthor =
        !authorQuery || q.author.toLowerCase().includes(authorQuery);
      const matchesLen = !maxLen || q.quote.length <= maxLen;
      return matchesAuthor && matchesLen;
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timeoutHandle);
  }
}

export interface FetchQuoteResult {
  quote: QuoteItem;
  nextDisplayedIds: string[];
  usedFallback: boolean;
}

function normalizeOptions(
  tagOrOptions?: string | QuoteQueryOptions,
): QuoteQueryOptions {
  if (typeof tagOrOptions === 'string') {
    return { tag: tagOrOptions, sourcePreference: 'auto' };
  }
  return {
    tag: tagOrOptions?.tag ?? 'all',
    maxLength: tagOrOptions?.maxLength ?? null,
    author: tagOrOptions?.author ?? '',
    sourcePreference: tagOrOptions?.sourcePreference ?? 'auto',
  };
}

function pickFromCuratedFallback(
  displayedQuoteIds: readonly string[],
  options: QuoteQueryOptions,
  lastQuoteId?: string | null,
): FetchQuoteResult {
  const authorQuery = options.author?.trim().toLowerCase() ?? '';
  const maxLen = options.maxLength ?? null;
  const tag = options.tag ?? 'all';

  let candidates = CURATED_QUOTES.filter((q) => {
    const matchesTag = tag === 'all' || q.tags.includes(tag);
    const matchesAuthor =
      !authorQuery || q.author.toLowerCase().includes(authorQuery);
    const matchesLen = !maxLen || q.quote.length <= maxLen;
    return matchesTag && matchesAuthor && matchesLen;
  });

  if (candidates.length === 0 && tag !== 'all') {
    candidates = CURATED_QUOTES.filter((q) => q.tags.includes(tag));
  }
  if (candidates.length === 0) {
    candidates = CURATED_QUOTES;
  }

  const selection = selectNextUnseenItem(
    candidates,
    displayedQuoteIds,
    lastQuoteId,
  );
  const chosen = selection.item ?? CURATED_QUOTES[0];

  return {
    quote: chosen,
    nextDisplayedIds: selection.nextDisplayedIds,
    usedFallback: true,
  };
}

/**
 * Fetches an unseen quote using CORS-verified sources (`randomapi.dev` and
 * `dummyjson.com`) by default so browsers do not emit CORS errors when
 * QuoteSlate's Vercel anti-bot challenge blocks localhost origins.
 */
export async function fetchUnseenQuote(
  displayedQuoteIds: readonly string[],
  tagOrOptions: string | QuoteQueryOptions = 'all',
  lastQuoteId?: string | null,
): Promise<FetchQuoteResult> {
  const options = normalizeOptions(tagOrOptions);
  const seenSet = new Set(displayedQuoteIds);

  const trySourcesInOrder: Array<() => Promise<QuoteItem[]>> =
    options.sourcePreference === 'quoteslate'
      ? [
          () => fetchQuoteSlateBatch(options),
          () => fetchRandomApiBatch(options),
          () => fetchDummyJsonBatch(options),
        ]
      : options.sourcePreference === 'randomapi'
        ? [
            () => fetchRandomApiBatch(options),
            () => fetchDummyJsonBatch(options),
          ]
        : [
            () => fetchRandomApiBatch(options),
            () => fetchDummyJsonBatch(options),
          ];

  for (const fetchBatch of trySourcesInOrder) {
    const candidates = await fetchBatch();
    const unseen = candidates.filter((q) => !seenSet.has(q.id));
    if (unseen.length > 0) {
      const chosen = unseen[0];
      return {
        quote: chosen,
        nextDisplayedIds: [...displayedQuoteIds, chosen.id],
        usedFallback: false,
      };
    }
  }

  // If a specific tag filter yielded no unseen remote results, relax tag once
  if (options.tag && options.tag !== 'all' && !options.author?.trim()) {
    const relaxedCandidates = await fetchRandomApiBatch({
      ...options,
      tag: 'all',
    });
    const unseenRelaxed = relaxedCandidates.filter((q) => !seenSet.has(q.id));
    if (unseenRelaxed.length > 0) {
      const chosen = unseenRelaxed[0];
      return {
        quote: chosen,
        nextDisplayedIds: [...displayedQuoteIds, chosen.id],
        usedFallback: false,
      };
    }
  }

  return pickFromCuratedFallback(displayedQuoteIds, options, lastQuoteId);
}
