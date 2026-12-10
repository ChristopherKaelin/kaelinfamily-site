// @ts-check
import { defineConfig, envField } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.kaelinfamily.com',
  output: 'server',
  adapter: vercel({}),

  env: {
    schema: {
      // Set in Vercel for Production only; optional so Preview and local builds still work
      SANITY_WRITE_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true })
    }
  },

  integrations: [mdx(), sitemap()],
  vite: {
    build: {
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['astro']
          }
        }
      }
    },

    plugins: [tailwindcss()]
  },
  compressHTML: true,
  build: {
    inlineStylesheets: 'never'
  }
});