import type { GetStaticPaths } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n/index';

export type Post = CollectionEntry<'journal'>;
export type Category = Post['data']['category'];

/** The brief's kinds of Journal content. */
export const CATEGORIES: Record<Category, string> = {
  projects: 'Projects',
  updates: 'Updates',
  engineering: 'Engineering',
  community: 'Community',
  milestones: 'Milestones',
  research: 'Research',
};

const CATEGORIES_PT: Record<Category, string> = {
  projects: 'Projetos',
  updates: 'Atualizações',
  engineering: 'Engenharia',
  community: 'Comunidade',
  milestones: 'Marcos',
  research: 'Investigação',
};

export const categoryLabel = (category: Category, locale: Locale = 'en') =>
  locale === 'pt' ? CATEGORIES_PT[category] : CATEGORIES[category];

export const STAGES = { finished: 'Finished', experimental: 'Experimental', planned: 'Planned' } as const;
const STAGES_PT: Record<keyof typeof STAGES, string> = {
  finished: 'Concluído',
  experimental: 'Experimental',
  planned: 'Planeado',
};
export const stageLabel = (stage: keyof typeof STAGES, locale: Locale = 'en') =>
  locale === 'pt' ? STAGES_PT[stage] : STAGES[stage];

/** Category filters appear once there is enough to filter. */
export const FILTER_THRESHOLD = { posts: 6, categories: 3 };
export const PAGE_SIZE = 9;

const dateFormats: Record<Locale, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
  pt: new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
};
export const formatDate = (date: Date, locale: Locale = 'en') => dateFormats[locale].format(date);
export const isoDay = (date: Date) => date.toISOString().slice(0, 10);

/** Featured first among equals, newest first otherwise. */
export const getPosts = async () =>
  (await getCollection('journal')).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || Number(b.data.featured) - Number(a.data.featured),
  );

/** The lead article: the newest featured post, or simply the newest. */
export const leadPost = (posts: Post[]) => posts.find((p) => p.data.featured) ?? posts[0];

export const postUrl = (post: Post) => `/journal/${post.id}/`;

/** Words in the prose only: MDX imports, exports and components don't count. */
export const readingTime = (post: Post, locale: Locale = 'en') => {
  const prose = (post.body ?? '')
    .replace(/^\s*(import|export)\s.*$/gm, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`[\]()-]/g, ' ');
  const words = prose.split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 220));
  return locale === 'pt' ? `${mins} min de leitura` : `${mins} min read`;
};

/** Up to `limit` related posts: shared projects first, then the same category, then the newest. */
export function relatedPosts(post: Post, posts: Post[], limit = 3) {
  const score = (other: Post) =>
    other.data.projects.filter((p) => post.data.projects.includes(p)).length * 4 +
    (other.data.category === post.data.category ? 2 : 0) +
    other.data.date.getTime() / 1e15;
  return posts
    .filter((other) => other.id !== post.id)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}

/** Shared static paths for /journal/ and /pt/journal/ (an .astro page cannot import another page's getStaticPaths). */
export const journalListPaths: GetStaticPaths = async ({ paginate }) => {
  const posts = await getPosts();
  const lead = leadPost(posts);
  // The lead article sits above the grid on the first page; the grid pages through the rest.
  const rest = posts.filter((p) => p !== lead);
  return paginate(rest, { pageSize: PAGE_SIZE, props: { lead, total: posts.length, all: posts } });
};

/** Shared static paths for /journal/[slug]/ and /pt/journal/[slug]/. */
export const journalPostPaths = async () => {
  const posts = await getPosts();
  return posts.map((post) => ({ params: { slug: post.id }, props: { post, related: relatedPosts(post, posts) } }));
};
