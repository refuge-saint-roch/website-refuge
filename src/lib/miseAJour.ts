// Dates de dernière modification, lues dans l'historique git au moment de la construction.
// Chaque enregistrement dans Pages CMS crée un commit : sa date est celle de la modification.
// La reconstruction automatique du lundi ne crée pas de commit, donc ne change pas ces dates.
import { execFileSync } from 'node:child_process';

function git(...args: string[]): string {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return ''; // pas de git, ou pas encore de commit
  }
}

// Un dépôt cloné « en surface » n'a que le dernier commit : la date d'un fichier précis y serait fausse.
const historiqueComplet = git('rev-parse', '--is-shallow-repository') === 'false';

function dateDuCommit(chemin?: string): Date | undefined {
  if (chemin && !historiqueComplet) return undefined;
  const iso = git('log', '-1', '--format=%cI', ...(chemin ? ['--', chemin] : []));
  return iso ? new Date(iso) : undefined;
}

/** Dernière modification du site, toutes pages confondues. */
export const majSite = dateDuCommit();

/** Dernière modification d'un fichier ou d'un dossier (ex. une fiche chien). */
export const majDe = (chemin: string) => dateDuCommit(chemin);

export const dateFr = (d: Date) =>
  d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });
