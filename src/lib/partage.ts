import sharp from 'sharp';
import { positionPhoto } from './cadrage';
import { trouverImage } from './images';

// Photo d'aperçu d'un chien quand sa fiche est partagée (Facebook, WhatsApp…) :
// un carré recadré exactement comme les vignettes du site (même cadrage automatique,
// même réglage « Cadrage de la photo principale » dans Pages CMS).

const COTE_MAX = 1200;

/** Taille de l'image d'aperçu, ou undefined si la photo n'est pas dans src/images. */
export function taillePartage(photo: string) {
  const image = trouverImage(photo);
  if (!image) return undefined;
  const cote = Math.min(COTE_MAX, image.width, image.height);
  return { largeur: cote, hauteur: cote };
}

/** JPEG carré de la photo, cadré comme sur le site. */
export async function imagePartage(photo: string, cadrage?: string): Promise<Uint8Array> {
  const fichier = `src${photo}`;
  const redresse = await sharp(fichier).rotate().toBuffer({ resolveWithObject: true });
  const { width: largeur, height: hauteur } = redresse.info;
  const cote = Math.min(largeur, hauteur);
  // Même calcul que object-position en CSS : « x% y% » place le carré dans la photo.
  const [px, py] = ((await positionPhoto(photo, cadrage)) ?? '50% 50%').split(' ').map((v) => parseFloat(v) / 100);
  return sharp(redresse.data)
    .extract({ left: Math.round((largeur - cote) * px), top: Math.round((hauteur - cote) * py), width: cote, height: cote })
    .resize(Math.min(COTE_MAX, cote))
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
}
