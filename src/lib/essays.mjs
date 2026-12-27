import { getCollection } from 'astro:content';

export async function publishedEssays() {
  const all = await getCollection('essays', ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.date - a.data.date);
}

export const minutes = (body = '') => Math.max(1, Math.round(body.split(/\s+/).length / 220));
export const day = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
