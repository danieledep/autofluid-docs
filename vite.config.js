import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // GitHub Pages serves the site from https://danieledep.github.io/postcss-autofluid-site/
  base: '/postcss-autofluid-site/',
  plugins: [tailwindcss()],
})
