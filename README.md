# postcss-autofluid-site

Landing page for [postcss-autofluid](https://github.com/danieledep/postcss-autofluid), built with Vite and Tailwind CSS 4 and made fluid by postcss-autofluid itself, installed from npm.

Live at https://danieledep.github.io/postcss-autofluid-site/

## How the styles work

- `index.html` holds the page; its styles are Tailwind utilities in the markup.
- `src/main.css` imports Tailwind's theme and utilities (no Preflight, the page is built on browser defaults), sets the colors, fonts, a 1px spacing scale (`p-16` is 16px) and the page's breakpoints (`sm` 561px, `md` 641px, `lg` 821px, `xl` 1024px, `2xl` 1201px), and keeps a few non-responsive components for the hand-highlighted code.
- `postcss.config.js` adds `postcss-autofluid` after Tailwind (which runs through `@tailwindcss/vite`), so every responsive size in the markup glides between breakpoints in browsers with CSS `@function` support and steps as written everywhere else.
- A breakpoint value marked important, like `lg:px-40!`, is a layout switch and keeps stepping, as the plugin's README describes.
- `src/main.js` runs the setup tabs, copy buttons, editor tabs and the resizable demo window.

## Develop

```sh
npm install
npm run dev       # local server with hot reload
npm run build     # production build in dist/
npm run preview   # serve dist/ at /postcss-autofluid-site/
```

`NO_FLUID=1 npm run build` builds plain Tailwind without the plugin, which is handy for comparing.

## Deploy

Every push to `main` runs `.github/workflows/pages.yml`, which installs, runs `npm run build` and deploys `dist/` to GitHub Pages. Vite's `base` is `/postcss-autofluid-site/` to match the Pages subpath; change it in `vite.config.js` for a custom domain.

Pages must use **GitHub Actions** as its source (Settings → Pages → Build and deployment → Source).
