import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { majDe } from '../lib/miseAJour';

// Plan du site pour Google (déclaré dans robots.txt). On n'y met que les pages utiles
// à la recherche : ni merci, ni 404, ni propositions, ni les chiens déjà adoptés.
const PAGES = ['/', '/adoption-chien', '/nos-conseils', '/dons-parrainages', '/devenez-benevole', '/nous-contacter'];

export const GET: APIRoute = async ({ site }) => {
  const chiens = (await getCollection('chiens')).filter((c) => c.data.statut !== 'adopté');
  const entrees = [
    ...PAGES.map((chemin) => ({ chemin, maj: undefined as Date | undefined })),
    ...chiens.map((c) => ({ chemin: `/chiens/${c.id}`, maj: c.filePath ? majDe(c.filePath) : undefined })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entrees
  .map(({ chemin, maj }) => `  <url><loc>${new URL(chemin, site).href}</loc>${maj ? `<lastmod>${maj.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`)
  .join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
