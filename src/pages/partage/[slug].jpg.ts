import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { imagePartage, taillePartage } from '../../lib/partage';

// /partage/<fiche>.jpg : image d'aperçu de la fiche d'un chien (voir src/lib/partage.ts).
export async function getStaticPaths() {
  const chiens = await getCollection('chiens');
  return chiens
    .filter((c) => taillePartage(c.data.photo))
    .map((c) => ({ params: { slug: c.id }, props: { photo: c.data.photo, cadrage: c.data.cadrage } }));
}

export const GET: APIRoute = async ({ props }) =>
  new Response(await imagePartage(props.photo, props.cadrage), { headers: { 'Content-Type': 'image/jpeg' } });
