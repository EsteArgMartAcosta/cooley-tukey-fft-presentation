# Cooley–Tukey FFT — Interactive Presentation

A standalone interactive presentation for **Numerical Analysis at IMPA**, presented by **David Esteban Martínez Costa**.

**Website:** https://esteargmartacosta.github.io/cooley-tukey-fft-presentation/

This project is independent of the older `FFTColeyTukey` atlas; no files or settings in that repository are used or modified.

## Current experience
The first scene is a full-screen cover featuring an animated, real radix-2, 16-point butterfly network, mathematical serif typography, the course, IMPA, the presenter, and a minimal scene counter. The design adapts to mobile screens and honors reduced-motion preferences.

## Develop locally
No dependencies or build step. From the root folder run `python3 -m http.server 8000`, then open http://localhost:8000.

## Update the presentation
- `index.html`: sections with class `scene`; first scene is the cover.
- `assets/styles.css`: typography, layout, motion, and reveal transitions.
- `assets/butterfly.js`: animated butterfly graph, stage animation, motion preferences.
- `assets/app.js`: navigation and sequential reveal orchestration.
- `.github/workflows/pages.yml`: deploy website automatically from `main`.

Within a scene, add `data-reveal` to any element that should be revealed step by step. Presentation shortcuts: Right arrow / Space to advance, Left arrow to go back, **F** for fullscreen, **B** to toggle background animation. The cover has no visible toolbar.

## GitHub Pages
The workflow deploys on every push to `main` and can also be run from Actions. If deployment is not enabled yet, open **Settings → Pages → Build and deployment → Source: GitHub Actions**. Once Pages reports a successful deployment, the site should be reachable at the website URL above.

The repository contains static assets; no external secret, build tool, or private credential is needed.
