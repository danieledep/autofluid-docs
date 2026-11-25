import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // GitHub Pages serves the site from https://danieledep.github.io/autofluid-site/
  base: '/autofluid-site/',
  plugins: [tailwindcss()],
})
