# Chess Web App — Design Spec

Date: 2026-07-23
Status: Approved

## Goal

A modern, responsive, fully playable Chess Web App where a human plays against an AI engine with adjustable difficulty. 100% client-side (no backend), deployed as a static site on GitHub Pages at `https://<username>.github.io/chess-web/`.

## Tech Stack

- **Vite + React 19 + TypeScript** — existing project scaffold, kept as-is.
- **Tailwind CSS v4** via `@tailwindcss/vite` plugin — utility-first styling, responsive layout, dark mode support.
- **chess.js** — move generation/validation, check/checkmate/stalemate/draw detection, FEN/PGN, captured-piece derivation.
- **react-chessboard** — board rendering, drag-and-drop, promotion picker, square highlighting, touch support.
- **stockfish** (nmrugg's npm package: single-threaded WASM build with automatic asm.js fallback) — runs inside a **Web Worker**, communicating over the UCI protocol via `postMessage`.
  - Single-threaded build is chosen specifically because it does **not** require `SharedArrayBuffer` / cross-origin-isolation (COOP/COEP headers), which GitHub Pages cannot be configured to send. This is what makes the engine "load reliably on GitHub Pages."
  - The worker script and `.wasm` binary are placed in `public/stockfish/` (served as static, unbundled assets) and referenced at runtime via `import.meta.env.BASE_URL + 'stockfish/...'` so the path resolves correctly under the `/chess-web/` project-page base path.
- **State management**: React Context + `useReducer`. No extra state library — app scope doesn't warrant one.
- **Testing**: Vitest, covering core non-UI logic only.

## Folder Structure

```
chess-web/
├── .github/workflows/deploy.yml       # CI: build + publish to GitHub Pages on push to main
├── public/
│   ├── stockfish/                     # worker script + .wasm binary (static assets)
│   ├── favicon.svg, icons.svg         # existing
├── src/
│   ├── main.tsx
│   ├── App.tsx                        # top-level layout: Board + side panel
│   ├── index.css                      # Tailwind entry
│   ├── engine/
│   │   ├── stockfishClient.ts         # Worker lifecycle, promise-based UCI command/response API
│   │   ├── difficulty.ts              # Easy/Medium/Hard -> Skill Level/Elo/movetime mapping
│   │   └── *.test.ts
│   ├── game/
│   │   ├── GameProvider.tsx           # Context provider wrapping chess.js instance + dispatch
│   │   ├── gameReducer.ts             # newGame/move/undo/resign actions, derived status
│   │   ├── types.ts                   # shared types (GameState, Difficulty, TimeControl, etc.)
│   │   └── gameReducer.test.ts
│   ├── hooks/
│   │   ├── useClock.ts                # per-side countdown timer, pause/resume on turn change
│   │   └── useClock.test.ts
│   ├── sound/
│   │   └── sfx.ts                     # Web Audio API synthesized move/capture/check/end tones
│   ├── components/
│   │   ├── Board.tsx                  # react-chessboard wrapper: legal-move + last-move highlight
│   │   ├── Clock.tsx
│   │   ├── MoveHistory.tsx
│   │   ├── EvalBar.tsx
│   │   ├── MaterialAdvantage.tsx
│   │   ├── GameControls.tsx           # undo, resign, hint button
│   │   ├── NewGameModal.tsx           # color / difficulty / time-control picker (shown pre-game)
│   │   └── GameOverModal.tsx          # checkmate/stalemate/draw/timeout/resign result
├── vite.config.ts                     # base: '/chess-web/'
├── tailwind.config not needed (Tailwind v4 CSS-first config in index.css)
└── package.json
```

## Core Features

### Play vs AI
- Difficulty levels: **Easy / Medium / Hard**, selected in `NewGameModal` before each game.
- Play as White or Black, selected in the same modal. If Black is chosen, the AI (White) makes the first move automatically and the board orientation flips.

### Difficulty → Engine Settings Mapping (`engine/difficulty.ts`)
| Level  | UCI options                          | Search limit        |
|--------|---------------------------------------|----------------------|
| Easy   | `Skill Level 2`, `UCI_LimitStrength=true`, `UCI_Elo 800` | `go movetime 300`   |
| Medium | `UCI_LimitStrength=true`, `UCI_Elo 1500`                  | `go movetime 800`   |
| Hard   | `Skill Level 20`, `UCI_LimitStrength=false`                | `go movetime 2000` (depth-capped ~14) |

### Essential Gameplay
- **Move history**: algebraic notation list, numbered by full move, in `MoveHistory.tsx`, derived from chess.js history.
- **Undo move**: pops the human move and the AI's reply together (one "turn" for the human), rebuilds board/game state from the trimmed history, resumes clocks from before that turn. Disabled while the engine is thinking.
- **Game timer**: configurable countdown clock per side, chosen in `NewGameModal` (e.g. 5|0, 10|0, 15|10, or Untimed). Active side's clock ticks down every second via `useClock`; reaching 0 ends the game as a loss on time (unless the opponent has insufficient mating material, per standard rules — out of scope to special-case, treated as a straightforward timeout loss for this app).
- **Move/capture sound effects**: synthesized via Web Audio API (`sound/sfx.ts`) — distinct short tones for move, capture, check, and game-end. No bundled audio files.
- **Smooth animations**: react-chessboard's built-in piece-slide animation on move; Tailwind transitions for modals/panels.

### Game State
- After every applied move (human or AI), `gameReducer` re-derives status from chess.js: `check`, `checkmate`, `stalemate`, `draw` (50-move, threefold, insufficient material), `in_progress`.
- Terminal states (`checkmate`/`stalemate`/`draw`/`timeout`/`resign`) open `GameOverModal` with the result and a "New Game" action.
- In-check state highlights the checked king's square on the board.

## Bonus Features (approved)

1. **Evaluation bar** (`EvalBar.tsx`) — vertical bar beside the board showing Stockfish's `info score cp`/`score mate` output for the current position (queried via a lightweight background `go movetime 300` after each move, not affecting the AI's actual move search).
2. **Hint system** — button in `GameControls` that requests a one-off best move from the worker (`go movetime 500`, without committing it) and highlights the suggested from/to squares on the board for ~2 seconds.
3. **Legal-move highlighting** — selecting a piece highlights its legal destination squares; the most recently played move's from/to squares stay highlighted until the next move.
4. **Material advantage display** (`MaterialAdvantage.tsx`) — shows captured pieces per side and the point differential (e.g. "+3") next to each player's clock/name, derived from chess.js board state.

## Data Flow

1. **New Game**: `NewGameModal` collects color, difficulty, time control → `GameProvider` resets the chess.js instance, initializes clocks, and sends UCI setup commands to the Stockfish worker. If the human chose Black, an AI move is requested immediately.
2. **Human move**: drag-drop on `Board` → chess.js validates → on success: reducer updates history/captures/status, active clock swaps, sound plays. If the game continues, an AI move request is dispatched.
3. **AI move**: current FEN sent to the worker → worker replies `bestmove` after `go movetime <n>` → applied to chess.js via the reducer → board/state update → sound plays.
4. **Eval bar update**: after any move settles, a background evaluation request updates the bar; a stale in-flight evaluation is discarded if a newer position arrives first.
5. **Hint**: on-demand `go movetime 500` request without applying the result to the game state; only used to highlight squares.
6. **Undo**: reducer trims the last human+AI move pair from chess.js history, rebuilds the board, restores clock values captured at the start of that turn.
7. **Game over**: reducer-derived terminal status (or clock timeout) opens `GameOverModal`.

## Error Handling

- Stockfish worker fails to load or the `.wasm` fetch is blocked: the `stockfish` package's internal fallback drops to asm.js automatically; if construction still throws, `stockfishClient` surfaces an `engine-unavailable` state, the app shows a small inline banner, and AI move requests are disabled (the human can still make moves against no opponent, avoiding a hard crash).
- Illegal drag targets are rejected by chess.js/react-chessboard directly (piece snaps back) — no custom error state needed.
- Clock reaching 0 is a normal terminal game state, not an exception path.

## Testing

Vitest unit tests for non-UI logic only:
- `gameReducer.test.ts` — new game, legal move application, undo (pair-based), resign, terminal status derivation (checkmate/stalemate/draw wiring against chess.js).
- `useClock.test.ts` — countdown tick, pause/resume on turn swap, timeout detection.
- `difficulty.test.ts` — Easy/Medium/Hard map to the correct UCI option set.

UI/board interaction (drag-drop, modals, animations, sound) is verified manually by running the app in-browser — not covered by automated tests.

## Deployment

- **Base path**: `vite.config.ts` sets `base: '/chess-web/'` for the GitHub project-page URL.
- **CI**: `.github/workflows/deploy.yml` — on push to `main`, runs `npm ci`, `npm run build`, and publishes `dist/` via `actions/deploy-pages`. Requires the repo's Pages source to be set to "GitHub Actions" once, manually, in repo settings.
- **Local commands**:
  ```
  npm install
  npm run dev        # local dev server
  npm run build       # production build to dist/
  npm run preview     # preview the production build locally
  ```
  Deployment itself is automatic on push to `main` once the workflow is merged and Pages is enabled — no manual deploy command needed.
