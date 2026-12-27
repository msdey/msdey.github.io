import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import sidenotes from './src/lib/sidenotes.mjs';
import { SITE } from './src/site.mjs';

export default defineConfig({
  site: SITE.url,
  integrations: [sitemap()],
  markdown: {
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex, sidenotes] }),
    shikiConfig: { themes: { light: 'github-light-high-contrast', dark: 'github-dark' } },
  },
});
