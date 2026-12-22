import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Static site served from the custom domain (public/CNAME) on GitHub Pages.
export default defineConfig({
  site: 'https://ninoredoble.is-a.dev',
  output: 'static',
  // React only for the small interactive islands (dock, scroll reveal, paper notes). They load
  // after the hero, so the first paint never waits on them.
  integrations: [react()],
  // Retired pages: old links land somewhere useful instead of a 404.
  redirects: {
    '/work/grid-mesh': '/work/brownout/',
    '/work/webhook-signing': '/work/tao-po/',
    '/lab/light-travel': '/lab/',
    '/lab/sun-at-8n': '/lab/',
    '/lab/field-notes': '/lab/',
    '/lab/twenty-four-seasons': '/lab/',
  },
  trailingSlash: 'ignore',
  // Inline the small stylesheets (a few KB each) so nothing blocks the first paint.
  build: { format: 'directory', inlineStylesheets: 'always' },
});
