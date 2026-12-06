import { execSync } from 'node:child_process';
import type { APIRoute } from 'astro';
import { projects } from '../data/projects';

// lastmod = date du dernier commit touchant les fichiers sources de la page
// (date du jour si ces fichiers ont des modifications non commitées).
const today = new Date().toISOString().slice(0, 10);
const lastmodOf = (files: string[]) => {
  try {
    const dirty = execSync(`git status --porcelain -- ${files.join(' ')}`, { encoding: 'utf8' }).trim();
    if (dirty) return today;
    return execSync(`git log -1 --format=%cs -- ${files.join(' ')}`, { encoding: 'utf8' }).trim() || today;
  } catch {
    return today;
  }
};

const pages = [
  { path: '/', priority: '1.0', src: ['src/pages/index.astro', 'src/data/projects.ts', 'src/data/services.ts', 'src/data/testimonials.ts'] },
  { path: '/realisations/', priority: '0.9', src: ['src/pages/realisations/index.astro', 'src/data/projects.ts'] },
  ...projects.map((p) => ({ path: `/realisations/${p.slug}/`, priority: '0.8', src: ['src/pages/realisations/[slug].astro', 'src/data/projects.ts'] })),
  { path: '/services/', priority: '0.9', src: ['src/pages/services/index.astro', 'src/data/services.ts', 'src/data/pricing.ts'] },
  { path: '/tarifs/', priority: '0.9', src: ['src/pages/tarifs.astro', 'src/data/pricing.ts'] },
  { path: '/a-propos/', priority: '0.7', src: ['src/pages/a-propos.astro', 'src/data/skills.ts'] },
  { path: '/contact/', priority: '0.8', src: ['src/pages/contact.astro', 'src/components/ContactForm.astro'] },
  { path: '/developpeur-web-freelance-casablanca/', priority: '0.8', src: ['src/pages/developpeur-web-freelance-casablanca.astro'] },
];

export const GET: APIRoute = ({ site }) => {
  const urls = pages
    .map((p) => `  <url>\n    <loc>${new URL(p.path, site).href}</loc>\n    <lastmod>${lastmodOf(p.src.map((f) => `"${f}"`))}</lastmod>\n    <priority>${p.priority}</priority>\n  </url>`)
    .join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
