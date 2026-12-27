import { kolam, SHAPES } from '../lib/kolam.mjs';

export function GET() {
  const k = kolam('favicon', SHAPES.small);
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${k.viewBox}"><rect width="100%" height="100%" rx="16" fill="#2b1f1c"/><path d="${k.d}" fill="none" stroke="#f1eee8" stroke-width="7" stroke-linecap="round"/></svg>`,
    { headers: { 'Content-Type': 'image/svg+xml' } },
  );
}
