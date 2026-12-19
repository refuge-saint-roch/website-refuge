import type { ImageMetadata } from 'astro';

// Les photos sont rangées dans src/images pour qu'Astro les redimensionne et les
// convertisse en WebP. Pages CMS écrit dans le contenu un chemin comme
// « /images/chiens/rex.jpg » : on retrouve ici le fichier correspondant.
const fichiers = import.meta.glob<{ default: ImageMetadata }>(
  '/src/images/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true },
);

/** Image optimisable, ou undefined si le chemin ne correspond à aucun fichier de src/images. */
export function trouverImage(chemin: string): ImageMetadata | undefined {
  return fichiers[`/src${chemin}`]?.default;
}
