// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

/**
 * Sinag's legal pages moved to the dedicated app-legal site. Astro emits a
 * redirect stub at each old path, so the redirect works on any host — including
 * ones that serve a Worker response and therefore never consult `_redirects`.
 *
 * `public/_redirects` keeps the same rules for hosts that do apply it, which is
 * what turns these into real 301s on Cloudflare Workers. Neither depends on the
 * other; both land on the same document.
 */
const SINAG = 'https://apps.ranio.xyz/sinag';

// https://astro.build/config
export default defineConfig({
  site: 'https://adrianbonpin.com',
  redirects: {
    '/sinag': `${SINAG}/`,
    '/sinag/privacy': `${SINAG}/privacy/`,
    '/sinag/support': `${SINAG}/support/`,
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
