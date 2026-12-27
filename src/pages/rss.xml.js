import rss from '@astrojs/rss';
import { publishedEssays } from '../lib/essays.mjs';
import { SITE } from '../site.mjs';

export async function GET() {
  const essays = await publishedEssays();
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: SITE.url,
    items: essays.filter((e) => !e.data.sample).map((e) => ({
      title: e.data.title, pubDate: e.data.date, description: e.data.summary,
      content: e.rendered?.html
        .replace(/<a class="only-dark"[\s\S]*?<\/a>/g, '')
        .replaceAll('="/essays/', `="${SITE.url}/essays/`), link: `/essays/${e.id}/`,
    })),
  });
}
