import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // GitHub Pages serves the site from https://danieledep.github.io/autofluid-docs/
  base: '/autofluid-docs/',
  plugins: [tailwindcss()],
})
