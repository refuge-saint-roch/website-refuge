import { z } from 'astro/zod';
import brut from '../data/infos.json';

// Informations du refuge, modifiables dans Pages CMS (« Informations du refuge »).
// Un champ vidé ou retiré par le CMS devient '' au lieu de faire échouer le build.
const texte = z.preprocess((v) => (typeof v === 'string' ? v.trim() : ''), z.string());

export const infos = z
  .object({
    telephone: texte,
    email: texte,
    adresse_postale: texte,
    cle_formulaire: texte,
    facebook: texte,
    lien_dons: texte,
    rib: texte,
    bic: texte,
    dons_materiels: texte,
    abandon: texte,
    numero_association: texte,
  })
  .parse(brut);

/** IBAN lisible : majuscules, par groupes de 4 (FR76 1234 …), quelle que soit la saisie. */
export const ibanLisible = (s: string) => ibanBrut(s).replace(/(.{4})(?=.)/g, '$1 ');
/** IBAN sans espaces, pour le copier-coller dans une appli bancaire. */
export const ibanBrut = (s: string) => s.replace(/\s+/g, '').toUpperCase();

/** Coupe un texte sur plusieurs lignes (adresse postale) en lignes non vides. */
export const lignes = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);
