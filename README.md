# postcss-autofluid-site

Landing page for [postcss-autofluid](https://github.com/danieledep/postcss-autofluid).

Live at https://danieledep.github.io/postcss-autofluid-site/

## Layout

- `site/index.html`: the whole page (styles and script are inline).
- `site/images/`: the two demo photos. Paths are relative, so the page works under the `/postcss-autofluid-site/` subpath and on a custom domain.

## Deploy

Every push to `main` runs `.github/workflows/pages.yml`, which uploads `site/` as is and deploys it to GitHub Pages. There is no build step to run locally; to preview, open `site/index.html` or run `npx serve site`.

Pages must use **GitHub Actions** as its source (Settings → Pages → Build and deployment → Source).
