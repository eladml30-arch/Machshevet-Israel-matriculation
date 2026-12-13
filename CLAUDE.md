# CLAUDE.md – Machshevet Israel bagrut study app ("אמונה וגאולה")

Hebrew (RTL) study app for the Israeli Jewish Thought matriculation exam, on the book "אמונה וגאולה". The owner writes in Hebrew; answer in Hebrew.
Published in two places from the same source:
1. **GitHub Pages PWA** (this repo, branch `main`, site root): https://eladml30-arch.github.io/Machshevet-Israel-matriculation/
2. **claude.ai artifact** (slug `daaecc95-243a-4333-a5ed-d2efb393c322`): https://claude.ai/artifact/U1E584x1soxNWgdTfZWzUy. It is public, so publishing needs shared_live "public" and artifact_title. It declares `sample` and `desktop`.

## Layout
- `src/build/build.js` builds `src/build/out/data.json` from `units1..7.js` (units: id, title, thinker, sum, segs, ann, flow…), `thinkers.js`, `compare.js`, `src/data/*.json` (exam questions `q_*` and official answers `a_*`) and `src/texts/<id with _>.txt`. Each text file is a unit's full source: `## ` h3, `### ` h4, `#### ` h5, `**bold**`, with blank lines between paragraphs.
- `src/app.html`: the whole UI, in the form published on claude.ai. It loads three.js from cdnjs.
- `src/pwa.js`: runs the build, copies `data.json`, wraps `src/app.html` into `index.html` (manifest, icons, install button, SW registration, local three.js), and bumps `CACHE` in `sw.js`.
- Generated, never edit by hand: `data.json`, `index.html`, and the `CACHE` line in `sw.js`.
- Static PWA files: `manifest.webmanifest`, `sw.js`, `icons/`, `three.min.js` (r128), `.nojekyll`.

## Build and test
`node src/pwa.js`. It must print `miss []`. Serve the repo root and check: home, a unit `#s-<id>` with all its tabs (`-full` and `-flow`), a question `#q-<n>`, and `#install`. Check at 375px and at desktop width, with no console errors. Then check offline: reload with the server stopped.

## Publish (only when the owner asks)
- GitHub: commit and push to `main`.
- Artifact: publish `src/app.html` as `index.html`, together with `data.json`.
