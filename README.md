# Site du refuge Saint-Roch

Site statique (Astro) avec une interface d'édition pour les bénévoles (Pages CMS).

## Pour les bénévoles

Tout le contenu se modifie depuis l'interface d'édition, sans toucher au code :

- **Chiens à l'adoption** : un formulaire par chien. Le site génère tout seul la vignette, la fiche détaillée et le lien de parrainage. L'âge est calculé à partir de la date de naissance. Passer un chien en « adopté » le retire de la liste (sa fiche reste en ligne et annonce qu'il a trouvé une famille). Les photos sont redimensionnées et compressées automatiquement par le site. Après chaque enregistrement, les photos d'un chien sont rangées toutes seules dans son dossier (« Photos » > chiens > nom du chien) et préparées (bandes noires des captures d'écran coupées, PNG convertis en JPEG), en une à deux minutes. Les vignettes sont cadrées automatiquement sur le chien ; si le cadrage se trompe, le champ « Cadrage de la photo principale » permet de choisir à la main. Préférer « adopté » à la suppression : supprimer une fiche dans Pages CMS laisse son dossier de photos (à supprimer dans « Photos »).
- **Textes** : accueil, adoption, étapes de l'adoption, bénévolat (au refuge et familles d'accueil, sur la même page), dons. Ces pages se modifient mais ne se suppriment pas.
- **Informations du refuge** : téléphone (au format 06 12 34 56 78), e-mail, adresse, lien HelloAsso, IBAN. Un lien HelloAsso ou un IBAN vide masque simplement le bloc correspondant sur le site.

Chaque enregistrement met le site à jour en ligne en une à deux minutes.

## Pour un développeur

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # génère le site dans dist/
```

- Contenu : `src/content/` (chiens, pages) et `src/data/infos.json`
- Schéma des données : `src/content.config.ts`
- Configuration de l'interface d'édition : `.pages.yml`
- Statistiques de visites : Cloudflare Web Analytics (script en bas de `src/layouts/Base.astro`, uniquement au build ; résultats dans le tableau de bord Cloudflare, Analytics & Logs > Web Analytics). Sans cookie, donc sans bandeau de consentement
- Formulaire de contact : Web3Forms (clé dans `src/data/infos.json`, champ `cle_formulaire`)
- Redirections des anciennes adresses Wix : `public/_redirects` ; page d'erreur : `src/pages/404.astro`
- Référencement : balises canoniques (sans « / » final), aperçus de partage (Open Graph) et fiche d'identité du refuge pour Google (JSON-LD, accueil seulement) dans `src/layouts/Base.astro` ; plan du site `src/pages/sitemap.xml.ts` (pages utiles et chiens non adoptés), déclaré dans `public/robots.txt`. Les fiches de chiens adoptés et les pages merci / 404 sont en `noindex`. Image d'aperçu d'un chien : `/partage/<fiche>.jpg`, carré cadré comme les vignettes (`src/lib/partage.ts`)
- Images : `src/images/` (chiens dans `chiens/<fiche>/`, rangées par `scripts/ranger-photos.mjs` via le workflow `ranger-photos.yml` après chaque modification d'une fiche ; photos du refuge dans `refuge/`), optimisées au build par `astro:assets` via `src/components/Photo.astro`. Avec `proportion`, les photos sont aussi découpées au format de leur case (mosaïque, cartes, fiches) en suivant leur cadrage, grâce au service d'images `src/lib/service-image.ts`. Polices hébergées dans `public/polices` ; cache d'un an pour `/_astro/*` et `/polices/*` (`public/_headers`). Le contenu garde des chemins `/images/...` (format écrit par Pages CMS), retrouvés par `src/lib/images.ts`
- Dates « mis à jour le » (pied de page, liste des chiens, chaque fiche) : lues dans l'historique git au build (`src/lib/miseAJour.ts`). Hébergement Cloudflare Workers (`wrangler.jsonc`, sert le dossier `dist/`) : build `npm run build`, déploiement `npx wrangler deploy` (le script `prebuild` récupère l'historique complet si le clone est partiel). Sans commit, rien ne s'affiche.
- Reconstruction automatique chaque lundi (âges, badge « Plus de 7 ans ») : `.github/workflows/reconstruction-hebdo.yml`, qui appelle un deploy hook Cloudflare

## Reste à faire avant la mise en ligne

- [x] Design du POC : version « Forêt » (pages actuelles du site), à améliorer ensuite
- [ ] Supprimer `src/pages/propositions/` avant la mise en ligne (la piste « Tableau du refuge » y reste en attendant)
- [x] Rapatrier les photos depuis Wix dans `src/images`
- [x] Créer un deploy hook Cloudflare et l'enregistrer dans les secrets GitHub (`CLOUDFLARE_DEPLOY_HOOK`) : testé le 19/12/2026
- [ ] Créer le formulaire HelloAsso et renseigner son lien
- [ ] Renseigner l'IBAN pour les virements
- [x] Créer le dépôt GitHub (refuge-saint-roch/website-refuge) et l'hébergement Cloudflare Workers avec le compte de l'association (refugesaintroch@gmail.com)
- [x] Brancher Pages CMS (testé : modification, ajout avec photo, suppression)
- [ ] Inviter les bénévoles dans Pages CMS
- [x] Faire pointer refuge-saint-roch.com vers Cloudflare (serveurs de noms dans Wix), l'attacher au Worker et rediriger la racine vers www : fait le 20/12/2026
- [x] Annuler le forfait Wix (fin le 27/12/2026) : annulé le 20/12/2026, le domaine reste payé chez Wix jusqu'au 16/11/2027
- [ ] Transférer le domaine de Wix vers Cloudflare en janvier (payé chez Wix jusqu'au 16/11/2027)
- [ ] Créer la clé Web3Forms pour le formulaire de contact
