// The image shown when a page is shared. Social sites need PNG, not SVG.
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { kolam, SHAPES } from '../../lib/kolam.mjs';
import { publishedEssays } from '../../lib/essays.mjs';
import { SITE } from '../../site.mjs';

export async function getStaticPaths() {
  const essays = await publishedEssays();
  return [
    { params: { id: 'home' }, props: { title: SITE.name } },
    ...essays.map((e) => ({ params: { id: e.id }, props: { title: e.data.title } })),
  ];
}

const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function wrap(text, width = 22) {
  const lines = [''];
  for (const word of text.split(/\s+/)) {
    const last = lines.at(-1);
    if (last && `${last} ${word}`.length > width) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines.slice(0, 5);
}

export function GET({ props }) {
  const k = kolam(props.title, SHAPES.square);
  const lines = wrap(props.title);
  const top = 315 - (lines.length - 1) * 36;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#2b1f1c"/>
    <rect x="36" y="36" width="1128" height="558" fill="none" stroke="#c4694a" stroke-width="2"/>
    <rect x="46" y="46" width="1108" height="538" fill="none" stroke="#c4694a" stroke-width="2"/>
    <g transform="translate(96 155) scale(${320 / k.width})"><path d="${k.d}" fill="none" stroke="#f1eee8" stroke-width="2.6"/><path d="${k.dots}" stroke="#d9a520" stroke-width="4" stroke-linecap="round"/></g>
    <g font-family="Tiro Bangla" fill="#f1eee8" font-size="58">${lines.map((l, i) => `<text x="490" y="${top + i * 72}">${escape(l)}</text>`).join('')}</g>
    <text x="490" y="540" font-family="Tiro Bangla" font-size="28" fill="#c4b5a9">${escape(SITE.url.replace('https://', ''))}</text>
  </svg>`;
  const png = new Resvg(svg, {
    font: { fontFiles: [path.resolve('src/assets/fonts/TiroBangla-Regular.ttf')], loadSystemFonts: false, defaultFontFamily: 'Tiro Bangla' },
  }).render().asPng();
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
}
