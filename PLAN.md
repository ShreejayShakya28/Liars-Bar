
# Liar's Bar — Development Plan

> Browser multiplayer game (3–4 players) inspired by Liar's Bar / Liar's Deck.
> In-memory rooms — no database required.

---

## Phase 1: Project Setup (DONE)

- [x] Monorepo with npm workspaces
- [x] Frontend: Vite + React 19 + TypeScript
- [x] Backend: Express + Socket.IO + TypeScript
- [x] Shared types package
- [x] Basic pages: Home, Lobby, Game
- [x] Git repository initialized

---

## Phase 2: Room & Lobby System

- [ ] `room:create` + `room:join` + `room:leave` socket handlers
- [ ] InMemoryRoomRepository
- [ ] Lobby page: room code display, player list, start button
- [ ] Host starts game (validate 3–4 players)
- [ ] Home page: create room + join room by code

---

## Phase 3: Core Game Engine (Server)
### TO DO
- [ ] DeckFactory (20 cards: 6A, 6K, 6Q, 2J)  Make for a 3 player game (4A, 4K, 4Q, 3J) deck sounds good.
- [ ] ShuffleService (Fisher-Yates)
- [ ] Deal 5 cards per player
- [ ] Pick random table rank and starting player
- [ ] `game:playCards` — validate turn, ownership, 1–3 cards
- [ ] `game:callLiar` — validate phase and challenge player
- [ ] LiarDeckRules — check truthfulness of played cards
- [ ] Turn progression to next living player
- [ ] Round end + redeal

---

## Phase 4: Roulette System

- [ ] RouletteService — per-player revolver state (6 chambers, 1 bullet)
- [ ] Trigger pull on liar resolution
- [ ] Safe → advance chamber
- [ ] Shot → eliminate player
- [ ] Detect winner (last alive)
- [ ] Game over flow

---

## Phase 5: Game Board UI

- [ ] Top-down table layout (100vw × 100vh)
- [ ] Player seats positioned around table
- [ ] Local player hand with card selection
- [ ] Opponent card backs
- [ ] Center pile + table rank badge
- [ ] Action panel: Play Cards / Call Liar buttons
- [ ] Turn indicator
- [ ] Game log
- [ ] Fullscreen button

---

## Phase 6: GIF Effects & Polish

- [ ] GifOverlay component (safe.gif / shot.gif)
- [ ] Roulette result triggers overlay
- [ ] Card movement animations (framer-motion)
- [ ] Table styling: dark wood, neon accents
- [ ] Responsive / fullscreenable

---

## Phase 7: Deployment

- [ ] Build frontend into backend static serving
- [ ] Single Render Web Service config (render.yaml)
- [ ] Production environment variables
- [ ] Deploy and test 4-browser multiplayer

---

## Later Improvements

- Turn timer (45s auto-play)
- Reconnection support (localStorage playerId)
- Sound effects
- Chat / emoji reactions
- Spectator mode
- Custom room settings
- Persistent accounts (PostgreSQL)
- Mobile layout
