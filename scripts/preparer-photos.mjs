// Prépare les photos des chiens envoyées depuis Pages CMS :
// - coupe les bandes unies autour de l'image (captures d'écran de téléphone
//   avec du noir au-dessus et en dessous de la photo, par exemple) ;
// - remet la photo dans le bon sens, réduit les très grandes images (2000 px
//   maximum) et convertit les PNG en JPEG, bien plus légers pour une photo.
// La fiche est mise à jour si le nom du fichier change (.png -> .jpg).
//
// Lancé par GitHub après chaque modification d'une fiche
// (.github/workflows/ranger-photos.yml), ou à la main : node scripts/preparer-photos.mjs
// Une photo déjà prête n'est pas retouchée : relancer le script ne change rien.
import sharp from 'sharp';
import { readdirSync, readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { basename, join } from 'node:path';

const FICHES = 'src/content/chiens';
const CHEMIN = /\/images\/chiens\/[^\s"',\]]+/g;
const COTE_MAX = 2000;
const ESSAI = process.argv.includes('--essai'); // affiche sans rien modifier
const ANALYSE = 200; // résolution de l'analyse des bandes (lignes et colonnes)

const enTete = (t) => t.match(/^---\r?\n[\s\S]*?\r?\n---/)?.[0] ?? '';

/**
 * Nombre de lignes (ou colonnes) unies depuis un bord : noir ou blanc presque pur,
 * sans aucun détail. Un ciel ou un mur ne sont jamais aussi uniformes.
 */
function bande(lignes) {
  const [ref] = lignes;
  if (ref.moyenne > 20 && ref.moyenne < 240) return 0;
  let n = 0;
  for (const l of lignes) {
    if (l.ecart > 4 || Math.abs(l.moyenne - ref.moyenne) > 6) break;
    n++;
  }
  return n;
}

async function bandes(fichier) {
  const { data } = await sharp(fichier)
    .rotate()
    .greyscale()
    .resize(ANALYSE, ANALYSE, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const stats = (valeurs) => {
    const moyenne = valeurs.reduce((a, b) => a + b, 0) / valeurs.length;
    const ecart = Math.sqrt(valeurs.reduce((a, b) => a + (b - moyenne) ** 2, 0) / valeurs.length);
    return { moyenne, ecart };
  };
  const lignes = [], colonnes = [];
  for (let y = 0; y < ANALYSE; y++) lignes.push(stats([...data.subarray(y * ANALYSE, (y + 1) * ANALYSE)]));
  for (let x = 0; x < ANALYSE; x++) {
    const col = [];
    for (let y = 0; y < ANALYSE; y++) col.push(data[y * ANALYSE + x]);
    colonnes.push(stats(col));
  }
  return {
    haut: bande(lignes),
    bas: bande([...lignes].reverse()),
    gauche: bande(colonnes),
    droite: bande([...colonnes].reverse()),
  };
}

let preparees = 0;
for (const nomFiche of readdirSync(FICHES).filter((f) => f.endsWith('.md'))) {
  const ficheChemin = join(FICHES, nomFiche);
  let texte = readFileSync(ficheChemin, 'utf8');
  for (const chemin of new Set(enTete(texte).match(CHEMIN) ?? [])) {
    const fichier = 'src' + chemin;
    if (!existsSync(fichier)) continue;
    const meta = await sharp(fichier).metadata();
    const tourne = (meta.orientation ?? 1) >= 5;
    const largeur = tourne ? meta.height : meta.width;
    const hauteur = tourne ? meta.width : meta.height;
    const b = await bandes(fichier);
    // Une bande compte à partir de 4 % de l'image ; on rogne une ligne de plus par sécurité.
    const rogne = (n, taille) => (n >= 8 ? Math.ceil(((n + 1) / ANALYSE) * taille) : 0);
    const coupe = {
      left: rogne(b.gauche, largeur),
      top: rogne(b.haut, hauteur),
    };
    coupe.width = largeur - coupe.left - rogne(b.droite, largeur);
    coupe.height = hauteur - coupe.top - rogne(b.bas, hauteur);
    const aRogner = coupe.width < largeur || coupe.height < hauteur;
    const estPng = meta.format === 'png';
    const tropGrande = Math.max(largeur, hauteur) > COTE_MAX * 1.2;
    const aTourner = (meta.orientation ?? 1) !== 1;
    if (!aRogner && !estPng && !tropGrande && !aTourner) continue;
    if (coupe.width < largeur * 0.3 || coupe.height < hauteur * 0.3) {
      console.warn(`Rognage ignoré (trop important) : ${fichier}`);
      continue;
    }

    if (ESSAI) {
      console.log(`[essai] ${fichier} : ${largeur}×${hauteur}${aRogner ? ` -> ${coupe.width}×${coupe.height}` : ''}${estPng ? ', PNG -> JPEG' : ''}${tropGrande ? ', réduite' : ''}${aTourner ? ', remise droite' : ''}`);
      continue;
    }
    let image = sharp(fichier).rotate();
    if (aRogner) image = image.extract(coupe);
    const sortie = await image
      .resize({ width: COTE_MAX, height: COTE_MAX, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 85, mozjpeg: true })
      .toBuffer();
    const nouveauChemin = estPng || !/\.jpe?g$/i.test(chemin) ? chemin.replace(/\.[^.\/]+$/, '.jpg') : chemin;
    const nouveauFichier = 'src' + nouveauChemin;
    if (nouveauChemin !== chemin && existsSync(nouveauFichier)) {
      console.warn(`Conversion ignorée, ${nouveauFichier} existe déjà`);
      continue;
    }
    writeFileSync(nouveauFichier, sortie);
    if (nouveauFichier !== fichier) unlinkSync(fichier);
    if (nouveauChemin !== chemin) texte = texte.replace(enTete(texte), enTete(texte).split(chemin).join(nouveauChemin));
    console.log(`${fichier} -> ${nouveauFichier}${aRogner ? ` (bandes coupées : ${largeur}×${hauteur} -> ${coupe.width}×${coupe.height})` : ''}`);
    preparees++;
  }
  if (texte !== readFileSync(ficheChemin, 'utf8')) writeFileSync(ficheChemin, texte);
}
console.log(preparees ? `${preparees} photo(s) préparée(s).` : 'Aucune photo à préparer.');
