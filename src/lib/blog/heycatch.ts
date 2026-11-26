import 'server-only';
import sanitizeHtml from 'sanitize-html';

/**
 * Статьи блога из HeyCatch (24.10.2026, по https://heycatch.ai/blog-agents.md).
 *
 * Статьи пишет HeyCatch; сайт только читает их API и рисует в своём
 * оформлении — ни базы, ни редактора. Ключ публикуемый (только чтение
 * опубликованных статей), передаётся параметром ?key=, как требует API:
 * по нему CDN кэширует ответ.
 *
 * Кэш — 5 минут: новая статья появляется сама, без выкладки. Любая ошибка
 * или таймаут не роняет страницу и сборку: список пуст, статья — 404.
 */

const API = 'https://api.heycatch.ai/v1';
const REVALIDATE = 300;

export type ArticleSummary = {
  slug: string;
  title: string;
  meta_description: string;
  published: string;
  updated: string;
  read_time: number;
  language: string;
  featured_image: string;
  hero_image_url: string;
};

export type Article = ArticleSummary & {
  content_html: string;
  jsonLd: Record<string, unknown> | null;
};

/**
 * Статьи HeyCatch, которые сайт не показывает (21.11.2026, решение владельца):
 * американская биржа DAT — не тема для перевозчиков Северных стран и Балтии.
 * Пропадают из списков, sitemap и по прямой ссылке (404).
 */
const HIDDEN = new Set(['dat-load-board-pricing', 'dat-load-board-for-box-trucks-setup-guide']);

function key(): string | null {
  return process.env.HEYCATCH_API_KEY?.trim() || null;
}

async function get<T>(path: string, params: Record<string, string> = {}): Promise<{ status: number; data: T | null }> {
  const k = key();
  if (!k) return { status: 0, data: null };
  const query = new URLSearchParams({ ...params, key: k });
  try {
    const response = await fetch(`${API}${path}?${query}`, {
      next: { revalidate: REVALIDATE, tags: ['blog'] },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return { status: response.status, data: null };
    return { status: response.status, data: (await response.json()) as T };
  } catch {
    return { status: 0, data: null };
  }
}

/** Все статьи, новые первыми: страницами по 50, пока не наберётся total. */
export async function listArticles(): Promise<ArticleSummary[]> {
  const all: ArticleSummary[] = [];
  for (let offset = 0; offset < 2000; offset += 50) {
    const { data } = await get<{ articles: ArticleSummary[]; total: number }>('/articles', {
      limit: '50',
      offset: String(offset),
    });
    if (!data) break;
    all.push(...data.articles.filter((a) => !HIDDEN.has(a.slug)));
    if (offset + data.articles.length >= data.total || data.articles.length === 0) break;
  }
  return all;
}

/** Есть ли хоть одна статья — от этого зависит ссылка «Блог» в меню. */
export async function hasArticles(): Promise<boolean> {
  const { data } = await get<{ total: number }>('/articles', { limit: '1' });
  return (data?.total ?? 0) > 0;
}

/** HeyCatch не ответил (лимит запросов, сбой, таймаут) — это не «статьи нет». */
export class BlogUnavailableError extends Error {
  constructor(slug: string) {
    super(`Blog API unavailable for ${slug}`);
    this.name = 'BlogUnavailableError';
  }
}

/**
 * Одна статья; null — такой нет.
 *
 * Сбой API — не «нет статьи» (22.11.2026): у HeyCatch лимит 60 запросов в
 * минуту, и при обходе сайта роботом ответ 429 превращался в 404 на живой
 * статье. Теперь при сбое статья собирается из списка (он в кэше одним
 * запросом) — текст для неё берётся из наших переводов, см. articleIn.
 * Нет её и в списке или недоступен и он — ошибка, а не 404: поисковик
 * придёт позже, а не выкинет страницу.
 */
export async function getArticle(slug: string): Promise<Article | null> {
  if (HIDDEN.has(slug)) return null;
  const { status, data } = await get<{ article: Article }>(`/articles/${encodeURIComponent(slug)}`);
  if (data?.article) return data.article;
  const unavailable = status === 0 || status === 429 || status >= 500;
  if (!unavailable) return null;
  const first = await get<{ articles: ArticleSummary[]; total: number }>('/articles', { limit: '50', offset: '0' });
  if (!first.data) throw new BlogUnavailableError(slug);
  const summary = (await listArticles()).find((a) => a.slug === slug);
  if (!summary) return null;
  return { ...summary, content_html: '', jsonLd: null };
}

/**
 * Чистка HTML статьи: заголовки, абзацы, списки, таблицы, ссылки,
 * цитаты, выделение, код. id остаётся только у h2/h3 — на них ведёт
 * оглавление. Скрипты, стили, iframe, on*-атрибуты и javascript: — прочь.
 *
 * Ссылки (08.11.2026): HeyCatch ставит ссылки на RAHTIS на случайный язык
 * (/lv/apply из финской статьи) и иногда без www — ведём их на язык статьи
 * и на www. Ссылки на мусорные «источники» (снимки чужих форумов) снимаем,
 * текст остаётся.
 */
const SITE_LOCALES = 'fi|en|sv|et|lv|lt|pl|de|ru|ro|nl|fr';
const JUNK_LINKS = /sentinel-team\.org/i;

export function cleanArticleHtml(html: string, lang = 'fi'): string {
  const own = lang === 'en' ? 'en' : SITE_LOCALES.split('|').includes(lang) ? lang : 'fi';
  return sanitizeHtml(html, {
    allowedTags: ['h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'a', 'blockquote', 'strong', 'em', 'b', 'i', 'code', 'pre', 'br', 'hr'],
    allowedAttributes: { h2: ['id'], h3: ['id'], a: ['href', 'title'], th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'] },
    allowedSchemes: ['https', 'http', 'mailto'],
    // Адрес сайта, написанный в тексте (не ссылкой), — тоже на язык статьи.
    textFilter: (text) => text.replace(new RegExp(`(?:www\\.)?rahtis\\.eu/(?:${SITE_LOCALES})(?![a-z])`, 'g'), `www.rahtis.eu/${own}`).replace(/\brahtis\.com\b/g, 'rahtis.eu'),
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href ?? '';
        // span не разрешён — санитайзер выбросит тег и оставит текст ссылки.
        if (JUNK_LINKS.test(href)) return { tagName: 'span', attribs: {} };
        const ours = href.match(new RegExp(`^https?://(?:www\\.)?rahtis\\.eu(?:/(?:${SITE_LOCALES}))?(/.*)?$`));
        if (ours) return { tagName, attribs: { ...attribs, href: `https://www.rahtis.eu/${own}${ours[1] && ours[1] !== '/' ? ours[1] : ''}` } };
        const external = /^https?:\/\//.test(href);
        return { tagName, attribs: external ? { ...attribs, rel: 'noopener', target: '_blank' } : attribs };
      },
    },
  });
}

/** Оглавление: h2 с id, кроме FAQ, — в том порядке, как в статье. */
export function tableOfContents(html: string): { id: string; text: string }[] {
  const items: { id: string; text: string }[] = [];
  for (const match of html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)) {
    if (match[1] === 'faq') continue;
    items.push({ id: match[1], text: decode(match[2].replace(/<[^>]+>/g, '')) });
  }
  return items;
}

/** Разрезать статью после списка «Key takeaways»: туда встаёт оглавление. */
export function splitAfterTakeaways(html: string): [string, string] {
  const start = html.search(/<h2>\s*Key takeaways\s*<\/h2>/i);
  if (start < 0) return ['', html];
  const listEnd = html.slice(start).search(/<\/(ul|ol)>/i);
  if (listEnd < 0) return ['', html];
  const cut = start + listEnd + html.slice(start + listEnd).indexOf('>') + 1;
  return [html.slice(0, cut), html.slice(cut)];
}

function decode(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}
