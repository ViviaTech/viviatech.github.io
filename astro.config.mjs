import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://viviatechnologies.com',
  // Every route is a folder, so links end in a slash and GitHub Pages never adds a redirect hop.
  trailingSlash: 'always',
  // Astro 7 defaults to JSX whitespace rules, which silently eats spaces between
  // inline elements in prose. Keep HTML rules.
  compressHTML: true,
  // Stylesheets ship as files. Astro hashes the styles it inlines into most pages for the CSP, but
  // not those of components rendered inside MDX, so inlining would let the policy block them.
  build: { inlineStylesheets: 'never' },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/og/') && !page.includes('/demo/'),
      i18n: { defaultLocale: 'en', locales: { en: 'en', pt: 'pt-PT' } },
    }),
  ],
  // English at the root, European Portuguese under /pt/ (src/i18n/).
  i18n: { defaultLocale: 'en', locales: ['en', 'pt'], routing: { prefixDefaultLocale: false } },
  // Shiki colours code with inline styles, which the CSP blocks. Code blocks stay plain.
  markdown: { syntaxHighlight: false },
  // Retired routes & unified contact hub redirects so shared links always land cleanly.
  redirects: {
    '/atomplasma/': '/atom/',
    '/pt/atomplasma/': '/pt/atom/',
    '/book/': '/contact/#book',
    '/pt/book/': '/pt/contact/#book',
    '/journal/meet-the-team/': '/#about',
    '/journal/quietly-powerful/': '/journal/',
    '/journal/tools-we-take/': '/journal/',
    '/journal/unfinished-idea/': '/journal/',
    '/journal/vivia-at-websummit/': '/journal/',
  },
  // GitHub Pages can't send response headers, so the policy ships as a <meta> tag.
  // Astro adds the script-src and style-src hashes for each page on top of these.
  // Pages that need more (the booking embed, analytics) add directives themselves.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "base-uri 'self'",
        "form-action 'none'",
        "object-src 'none'",
      ],
    },
  },
});
