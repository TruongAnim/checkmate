# Chess vs AI

A fully playable, responsive chess app. Play against Stockfish with adjustable difficulty (Easy/Medium/Hard), as White or Black, with move history, undo, a configurable game clock, sound effects, an evaluation bar, hints, and legal-move/material-advantage highlighting. 100% client-side — no backend.

## Tech stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4
- [chess.js](https://github.com/jhlywa/chess.js) for rules/state
- [react-chessboard](https://github.com/Clariity/react-chessboard) for the board UI
- [Stockfish 18 (lite, single-threaded WASM)](https://github.com/nmrugg/stockfish.js), run in a Web Worker over UCI
- Vitest for unit tests of core game logic

## Run locally

```bash
npm install
npm run dev
```

## Test

```bash
npm test
```

## Build

```bash
npm run build
npm run preview   # preview the production build locally
```

## Deploy to GitHub Pages

Deployment is automatic: pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the app and publishes `dist/` to GitHub Pages.

One-time setup: in the repository's **Settings → Pages**, set **Source** to **GitHub Actions**. After that, every push to `main` redeploys automatically — no manual deploy command needed.

The site is served at `https://<username>.github.io/chess-web/`. If you rename the repository, update `base` in `vite.config.ts` to match.
