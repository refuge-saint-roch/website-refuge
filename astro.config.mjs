import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.refuge-saint-roch.com',
  trailingSlash: 'ignore',
  // Recadrage des photos selon leur cadrage (voir src/lib/service-image.ts).
  image: { service: { entrypoint: './src/lib/service-image.ts' } },
});
