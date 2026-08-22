# Checkmate

Play chess against Stockfish in your browser. 100% client-side — no backend, no account.

## Features

- **Play the engine** as White or Black, at Easy / Medium / Hard
- **Game clock** with 3/5/10 min, 15|10, or untimed
- **Promotion picker** — queen, rook, bishop, or knight
- **Evaluation bar** with a numeric score, always computed at full engine strength
- **Hints** drawn as an arrow on the board
- **Review mode** — click any move (or use ← / →) to step through the game, then jump back to live
- **Copy PGN / FEN** to analyse the game elsewhere
- **Undo**, resign, rematch, and take-back after a loss
- **Resume after a refresh** — the game and your settings are saved locally
- Board themes, sound toggle, legal-move dots, and board flip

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

## Notes on the engine

The bundled build reports `UCI_Elo min 1320`, so Easy cannot be expressed as a low Elo — it turns
the Elo limiter off and uses `Skill Level` instead. Every difficulty writes the same set of UCI
options, because the engine keeps an option until something overwrites it; an option set that
skipped a name would silently inherit the previous game's value.

The eval bar and hints always run at full strength, independent of the opponent's difficulty, and
evaluations are only requested while the engine is idle so they never delay the opponent's reply.

## Deploy to GitHub Pages

Deployment is automatic: pushing to `main` triggers `.github/workflows/deploy.yml`, which runs the
tests and lint, builds the app, and publishes `dist/` to GitHub Pages.

One-time setup, both of which the workflow token cannot do for you:

1. **Settings → Pages → Source → GitHub Actions**.
2. **Settings → Environments → `github-pages` → Deployment branches** must allow `main`. GitHub
   seeds that rule with the repository's default branch, so it rejects `main` if the default is
   something else.

The site is served at the custom domain in `public/CNAME` (`checkmate.earth.io.vn`), so `base` in
`vite.config.ts` is `/` — assets resolve from the domain root. The `<username>.github.io/<repo>/`
URL now redirects to that domain.

If you ever remove the custom domain, set `base` back to `/<repo-name>/` (and delete
`public/CNAME`), or every asset will 404 and the page will render blank. The `CNAME` file lives in
`public/` so it is copied into the deployed artifact and the domain survives redeploys.
