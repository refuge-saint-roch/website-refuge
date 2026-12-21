// Service d'images du site : celui d'Astro (sharp), plus le recadrage selon le cadrage
// des photos (« 50% 16% », le même format que object-position en CSS).
// Astro ne sait recadrer que sur des positions nommées (haut, centre…) : quand la
// position est en pourcentages, on découpe d'abord la photo au bon format ici, puis
// Astro la redimensionne et la convertit comme d'habitude.
import type { LocalImageService } from 'astro';
import sharpService from 'astro/assets/services/sharp';
import sharp from 'sharp';

const POURCENTAGES = /^(\d+(?:\.\d+)?)% (\d+(?:\.\d+)?)%$/;

const service: LocalImageService = {
  ...(sharpService as LocalImageService),
  async transform(entree, options, config) {
    const position = typeof options.position === 'string' ? options.position.match(POURCENTAGES) : null;
    const { width, height } = options;
    if (!position || !width || !height || options.fit !== 'cover') {
      return (sharpService as LocalImageService).transform(entree, options, config);
    }
    const { data, info } = await sharp(entree).rotate().toBuffer({ resolveWithObject: true });
    const format = width / height;
    const largeur = Math.min(info.width, Math.round(info.height * format));
    const hauteur = Math.min(info.height, Math.round(largeur / format));
    const decoupe = await sharp(data)
      .extract({
        left: Math.round(((info.width - largeur) * Number(position[1])) / 100),
        top: Math.round(((info.height - hauteur) * Number(position[2])) / 100),
        width: largeur,
        height: hauteur,
      })
      .jpeg({ quality: 95 })
      .toBuffer();
    return (sharpService as LocalImageService).transform(decoupe, { ...options, position: undefined }, config);
  },
};

export default service;
