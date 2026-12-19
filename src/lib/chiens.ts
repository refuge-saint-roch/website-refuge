import { getCollection, type CollectionEntry } from 'astro:content';

export type Chien = CollectionEntry<'chiens'>;

export function ageEnMois(naissance: string, aujourdhui = new Date()) {
  const [a, m] = naissance.split('-').map(Number);
  return (aujourdhui.getFullYear() - a) * 12 + (aujourdhui.getMonth() + 1 - m);
}

export function age(naissance: string) {
  const mois = ageEnMois(naissance);
  if (mois < 12) return `${Math.max(mois, 1)} mois`;
  const ans = Math.floor(mois / 12);
  return ans === 1 ? '1 an' : `${ans} ans`;
}

export const estSenior = (c: Chien) => ageEnMois(c.data.naissance) >= 7 * 12;

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export function moisAnnee(naissance: string) {
  const [a, m] = naissance.split('-').map(Number);
  return `${MOIS[m - 1]} ${a}`;
}

/** Chiens visibles sur le site (non adoptés), triés par nom. */
export async function chiensALAdoption() {
  const tous = await getCollection('chiens');
  return tous
    .filter((c) => c.data.statut !== 'adopté')
    .sort((a, b) => a.data.nom.localeCompare(b.data.nom, 'fr'));
}

/**
 * Choisit `n` chiens différents parmi ceux à l'adoption, en commençant au rang `depart`
 * et en reprenant au début si besoin. Sert à illustrer les pages avec les chiens
 * réellement présents : un chien adopté disparaît tout seul des illustrations.
 */
export function quelquesChiens(chiens: Chien[], n: number, depart = 0): Chien[] {
  if (chiens.length === 0) return [];
  return Array.from({ length: Math.min(n, chiens.length) }, (_, i) => chiens[(depart + i) % chiens.length]);
}

export const telLien = (tel: string) => `tel:+33${tel.replace(/\D/g, '').replace(/^0/, '')}`;

/** Met en minuscule la première lettre seulement (« Basset fauve de Bretagne » → « basset fauve de Bretagne »). */
export const minuscule = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
