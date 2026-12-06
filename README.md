# Anish Biswas — Portfolio Pages

A standalone GitHub Pages copy of the bilingual personal portfolio, built with static HTML, CSS, and JavaScript.

## Live sites

- [Standalone GitHub Pages site](https://anish-dev21.github.io/portfolio-pages/)
- [Main portfolio on anishbiswas.de](https://anishbiswas.de/)

## Repositories

- [Standalone Pages repository](https://github.com/anish-dev21/portfolio-pages) — this repository.
- [Main portfolio source](https://github.com/anish-dev21/Portfolio) — the source for the custom-domain site.

## Run locally

From the repository root, start a local static server:

```sh
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Deployment and updates

Pushing to `main` deploys this site through [`.github/workflows/pages.yml`](.github/workflows/pages.yml). This copy is independently deployed without the custom-domain configuration, so its GitHub Pages URL remains available separately.

The main portfolio and this repository are maintained separately. Apply future shared site updates to both repositories.
