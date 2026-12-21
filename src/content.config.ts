import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { CADRAGES } from './lib/cadrage';

// Pages CMS peut écrire un champ vide, null ou l'omettre : on ramène tout à ''.
// Un numéro tapé sans espaces (ex. identification 250269811270817) arrive comme un nombre :
// on le garde tel quel en texte au lieu de faire échouer la construction du site.
const texte = z.preprocess((v) => (v == null ? '' : String(v)), z.string());

const entente = z.enum(['Oui', 'Non', 'À tester', 'Ne connaît pas']).default('Ne connaît pas');

const chiens = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/chiens' }),
  schema: z.object({
    nom: z.string(),
    statut: z.enum(['disponible', 'réservé', 'adopté']).default('disponible'),
    sexe: z.enum(['Mâle', 'Femelle']),
    race: z.string(),
    naissance: z.string().regex(/^\d{4}-\d{2}$/, 'Format AAAA-MM'),
    taille: texte,
    identification: texte,
    sante: texte,
    enfants: entente,
    chiens: entente,
    chats: entente,
    jardin: z.preprocess((v) => v ?? '', z.enum(['', 'Préférable', 'Indispensable'])),
    categorie: z.boolean().default(false),
    photo: z.string(),
    photos: z.preprocess((v) => v ?? [], z.array(z.string())),
    cadrage: z.preprocess((v) => v || 'Automatique', z.enum(CADRAGES)),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    titre: z.string(),
    etapes: z.array(z.string()).optional(),
  }),
});

export const collections = { chiens, pages };
