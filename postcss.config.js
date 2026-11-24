// Tailwind runs as a Vite plugin (vite.config.js); Vite runs PostCSS after it,
// so postcss-autofluid reads Tailwind's output and makes it fluid.
// NO_FLUID=1 builds plain Tailwind, for comparing against the original page.
export default {
  plugins: process.env.NO_FLUID ? {} : { 'postcss-autofluid': {} },
}
