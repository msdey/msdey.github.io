# msdey.github.io

A kolam-themed personal site, built with [Astro](https://astro.build) and published to GitHub Pages.

    npm install
    npm run dev          # work on the site locally
    npm test             # check the kolam generator
    npm run build && npm run check:ready

**Write an essay:** add a Markdown file to `src/content/essays/` with `title`, `date` and `summary`.
Add `draft: true` to keep it off the site. This repository is public, so drafts are still readable on GitHub.

**Before the first publish**
1. Replace every bracketed placeholder and delete `sample-essay.md`. Publishing stops while any remain.
2. In the repository settings, under Pages, set the source to **GitHub Actions**.
3. Merge into `master`.
