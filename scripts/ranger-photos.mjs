// Range les photos des chiens dans un dossier par chien :
// src/images/chiens/rex.jpg  ->  src/images/chiens/rex/rex.jpg
// et met à jour les chemins dans la fiche (src/content/chiens/rex.md).
//
// Lancé automatiquement par GitHub après chaque modification d'une fiche
// (.github/workflows/ranger-photos.yml), ou à la main : node scripts/ranger-photos.mjs
//
// Ne supprime jamais rien : une photo envoyée mais pas encore utilisée par une
// fiche reste où elle est (Pages CMS l'enregistre avant la fiche elle-même).
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';

const FICHES = 'src/content/chiens';
const RACINE = 'src/images'; // « /images/… » dans le contenu = src/images/… dans le dépôt
const CHEMIN = /\/images\/chiens\/[^\s"',\]]+/g;

const enTete = (texte) => texte.match(/^---\r?\n[\s\S]*?\r?\n---/)?.[0] ?? '';

const fiches = readdirSync(FICHES)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const fichier = join(FICHES, f);
    const texte = readFileSync(fichier, 'utf8');
    return { fichier, slug: basename(f, '.md'), texte, chemins: [...new Set(enTete(texte).match(CHEMIN) ?? [])] };
  });

// Une photo utilisée par deux fiches reste en place (on ne sait pas à qui la ranger).
const utilisations = new Map();
for (const f of fiches) for (const c of f.chemins) utilisations.set(c, (utilisations.get(c) ?? 0) + 1);

let deplacees = 0;
for (const f of fiches) {
  let entete = enTete(f.texte);
  for (const ancien of f.chemins) {
    if (dirname(ancien) === `/images/chiens/${f.slug}`) continue; // déjà rangée
    if (utilisations.get(ancien) > 1) continue;
    const source = RACINE + ancien.slice('/images'.length);
    if (!existsSync(source)) {
      console.warn(`Introuvable, ignorée : ${source} (fiche ${f.fichier})`);
      continue;
    }
    // Nom libre dans le dossier du chien (rex.jpg, rex-2.jpg…)
    const ext = extname(ancien);
    const nom = basename(ancien, ext);
    let nouveau = `/images/chiens/${f.slug}/${nom}${ext}`;
    for (let n = 2; existsSync(RACINE + nouveau.slice('/images'.length)); n++) {
      nouveau = `/images/chiens/${f.slug}/${nom}-${n}${ext}`;
    }
    const destination = RACINE + nouveau.slice('/images'.length);
    mkdirSync(dirname(destination), { recursive: true });
    renameSync(source, destination);
    entete = entete.split(ancien).join(nouveau);
    console.log(`${source} -> ${destination}`);
    deplacees++;
  }
  const texte = f.texte.replace(enTete(f.texte), entete);
  if (texte !== f.texte) writeFileSync(f.fichier, texte);
}
console.log(deplacees ? `${deplacees} photo(s) rangée(s).` : 'Rien à ranger.');
