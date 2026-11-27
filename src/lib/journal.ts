import { getCollection, type CollectionEntry } from 'astro:content';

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

export const STAGES = { finished: 'Finished', experimental: 'Experimental', planned: 'Planned' } as const;

/** Category filters appear once there is enough to filter. */
export const FILTER_THRESHOLD = { posts: 6, categories: 3 };
export const PAGE_SIZE = 9;

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const formatDate = (date: Date) => dateFormat.format(date);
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
export const readingTime = (post: Post) => {
  const prose = (post.body ?? '')
    .replace(/^\s*(import|export)\s.*$/gm, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`[\]()-]/g, ' ');
  const words = prose.split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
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
