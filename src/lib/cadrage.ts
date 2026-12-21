import sharp from 'sharp';

// Cadrage des photos des chiens quand elles sont recadrées (vignettes carrées,
// mosaïque, ronds des parrainages…). Par défaut, le site cherche tout seul la
// zone la plus intéressante de la photo (stratégie « attention » de sharp :
// contrastes, couleurs, détails). Dans Pages CMS, le champ « Cadrage » permet
// de forcer une zone si le choix automatique se trompe.

export const CADRAGES_MANUELS: Record<string, string> = {
  'Au centre': '50% 50%',
  'En haut': '50% 0%',
  'En bas': '50% 100%',
  'À gauche': '0% 50%',
  'À droite': '100% 50%',
  'En haut à gauche': '0% 0%',
  'En haut à droite': '100% 0%',
  'En bas à gauche': '0% 100%',
  'En bas à droite': '100% 100%',
};
export const CADRAGES = ['Automatique', ...Object.keys(CADRAGES_MANUELS)] as const;

const calculs = new Map<string, Promise<string | undefined>>();

/**
 * Valeur CSS object-position pour une photo : celle choisie dans Pages CMS,
 * sinon le cadrage automatique (photos des chiens uniquement).
 */
export function positionPhoto(chemin: string, cadrage?: string): Promise<string | undefined> {
  if (cadrage && CADRAGES_MANUELS[cadrage]) return Promise.resolve(CADRAGES_MANUELS[cadrage]);
  if (!chemin.startsWith('/images/chiens/')) return Promise.resolve(undefined);
  if (!calculs.has(chemin)) calculs.set(chemin, cadrageAutomatique(`src${chemin}`));
  return calculs.get(chemin)!;
}

async function cadrageAutomatique(fichier: string): Promise<string | undefined> {
  try {
    const cote = 200;
    const meta = await sharp(fichier).metadata();
    const tourne = (meta.orientation ?? 1) >= 5;
    const largeur = (tourne ? meta.height : meta.width) ?? 0;
    const hauteur = (tourne ? meta.width : meta.height) ?? 0;
    if (!largeur || !hauteur) return undefined;
    // sharp choisit le meilleur carré ; on traduit sa position en pourcentages CSS.
    const { info } = await sharp(fichier)
      .rotate()
      .resize(cote, cote, { fit: 'cover', position: sharp.strategy.attention })
      .toBuffer({ resolveWithObject: true });
    const echelle = cote / Math.min(largeur, hauteur);
    const pourcent = (decalage: number | undefined, taille: number) => {
      const marge = Math.round(taille * echelle) - cote;
      return marge > 0 ? Math.round((Math.abs(decalage ?? 0) / marge) * 100) : 50;
    };
    const x = pourcent(info.cropOffsetLeft, largeur);
    const y = pourcent(info.cropOffsetTop, hauteur);
    return `${Math.min(100, x)}% ${Math.min(100, y)}%`;
  } catch {
    return undefined;
  }
}
