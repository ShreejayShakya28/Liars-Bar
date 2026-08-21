# 1. Game Scope
Vibecore Audit Branch New Feature
Changed For the stop tracking

## Goal

Build a fully functional browser multiplayer game inspired by **Liar’s Bar / Liar’s Deck**.

The game should support:

- 3–4 players in one room.
- Live multiplayer over WebSockets.
- Top-down colorful table view.
- Mouse-based card selection and actions.
- Fullscreenable UI.
- Liar-call mechanic.
- Russian roulette / gunshot penalty mechanic.
- Safe GIF when player survives.
- Failed/death GIF when player gets shot.
- Simple but clean architecture using good coding practices and SOLID principles.

---

# 2. Recommended Tech Stack

## Frontend

Use:

```txt
React + TypeScript + Vite
```

Recommended libraries:

```txt
socket.io-client
zustand
react-router-dom
framer-motion
```

Purpose:

- **React**: UI.
- **TypeScript**: safer game state and event types.
- **Vite**: fast frontend development.
- **Socket.IO Client**: multiplayer events.
- **Zustand**: simple frontend state management.
- **Framer Motion**: card movement, reveal animations, overlays.

## Backend

Use:

```txt
Node.js + Express + TypeScript + Socket.IO
```

Recommended libraries:

```txt
express
socket.io
zod
nanoid
cors
```

Purpose:

- **Express**: HTTP server.
- **Socket.IO**: real-time rooms and gameplay.
- **Zod**: validating socket payloads.
- **nanoid**: room IDs.
- **TypeScript**: shared contracts and type safety.

## Deployment

For easiest free deployment:

```txt
Single Render Web Service
```

The backend can serve the built React frontend.

This avoids separate frontend/backend deployment issues, CORS problems, and WebSocket origin problems.

---

# 3. High-Level Architecture

## Recommended Deployment Architecture

```txt
Browser
   |
   | HTTP + WebSocket
   |
Render Web Service
   |
   | Express serves frontend files
   | Socket.IO handles multiplayer
   |
Node.js Game Server
```

For MVP, use **in-memory rooms**.

This means:

- Rooms disappear if the server restarts.
- No database is required.
- Easier and faster to build.

Later, you can add Redis/PostgreSQL if you want persistent accounts, rankings, reconnection after restart, etc.

---

# 4. Game Rules for MVP

The linked guide describes Liar’s Deck with:

- Table type: King, Queen, or Ace.
- Deck: 6 Aces, 6 Kings, 6 Queens, 2 Jokers.
- Joker counts as any card.
- Each player receives 5 cards.
- Players place cards while claiming they match the table type.
- Next player can believe or call liar.
- If liar call is correct, the liar gets Russian roulette.
- If liar call is wrong, the caller gets Russian roulette.
- Gun has 6 chambers, one bullet.

## MVP Rule Set

To keep implementation simple and playable:

### Players

```txt
3–4 players
```

### Deck

```txt
6 Aces
6 Kings
6 Queens
2 Jokers
Total: 20 cards
```

### Round Start

1. Randomly choose table type:

```txt
ACE_TABLE
KING_TABLE
QUEEN_TABLE
```

2. Shuffle deck.
3. Deal 5 cards to each active player.
4. Pick random starting player.

### Player Turn

Current player selects 1–3 cards from hand and clicks:

```txt
Play Cards
```

The player’s claim is always:

```txt
“These cards are the current table rank.”
```

Example:

```txt
Table type: King
Player plays 2 cards
Claim: “I played 2 Kings”
```

The actual cards may be truth or lie.

### Next Player Decision

The next living player can either:

```txt
Call Liar
```

or

```txt
Accept / Continue by playing cards
```

If they play cards, the previous play is accepted and the game continues.

### Liar Resolution

When a player calls liar:

- Reveal the previously played cards.
- Check whether every card was valid.

A card is valid if:

```txt
card.rank === tableRank || card.rank === JOKER
```

If previous player told truth:

```txt
Caller was wrong.
Caller must play Russian roulette.
```

If previous player lied:

```txt
Previous player was caught.
Previous player must play Russian roulette.
```

### Russian Roulette

Each player has their own revolver state:

```txt
6 chambers
1 bullet
current chamber index
```

When punished:

1. Server checks if current chamber contains bullet.
2. If safe:
   - Show safe GIF.
   - Increment chamber.
   - Player stays alive.
3. If bullet:
   - Show death/shot GIF.
   - Player is eliminated.
   - Their cards are removed.
   - Their gun can be reset or ignored.

Recommended MVP behavior:

```txt
Each player has a random bullet position from 0 to 5.
Each penalty advances that player’s chamber.
If chamber === bulletPosition, player dies.
```

### After Liar Resolution

After a liar call:

1. Play GIF animation.
2. If only one player remains alive, game ends.
3. Otherwise, start a new round:
   - New table rank.
   - Redeal cards.
   - Start from the punished player if alive, otherwise next living player.

This is simpler and avoids complex mid-round cleanup.

---

# 5. Important Rule Clarification

Your message says:

> if the player calls liar correctly the player should take a gunshot

In the actual Liar’s Deck style rule, it should be:

```txt
If caller is correct, the accused liar takes the gunshot.
If caller is wrong, the caller takes the gunshot.
```

So the implementation should follow this:

```txt
Correct liar call = liar punished
Wrong liar call = caller punished
```

---

# 6. Main Game State Machine

The backend should own the full game state.

Never trust the frontend for game logic.

## Game Phases

```ts
type GamePhase =
  | "LOBBY"
  | "DEALING"
  | "WAITING_FOR_PLAY"
  | "WAITING_FOR_CHALLENGE"
  | "RESOLVING_LIAR"
  | "ROULETTE"
  | "ROUND_END"
  | "GAME_OVER";
```

## Typical Flow

```txt
LOBBY
  ↓ host starts game
DEALING
  ↓ cards dealt
WAITING_FOR_PLAY
  ↓ current player plays 1–3 cards
WAITING_FOR_CHALLENGE
  ↓ next player calls liar OR plays cards
RESOLVING_LIAR
  ↓ truth check
ROULETTE
  ↓ safe or shot GIF result
ROUND_END
  ↓ redeal if more than 1 alive
DEALING
```

---

# 7. Data Models

## Card

```ts
export type CardRank = "ACE" | "KING" | "QUEEN" | "JOKER";

export interface Card {
  id: string;
  rank: CardRank;
}
```

## Player

```ts
export interface Player {
  id: string;
  socketId: string;
  name: string;
  seatIndex: number;
  isHost: boolean;
  isConnected: boolean;
  isAlive: boolean;
  hand: Card[];
  roulette: RouletteState;
}
```

## Roulette State

```ts
export interface RouletteState {
  bulletIndex: number;
  currentIndex: number;
  chamberCount: 6;
}
```

## Played Cards

```ts
export interface PlayedMove {
  playerId: string;
  cards: Card[];
  declaredRank: "ACE" | "KING" | "QUEEN";
  timestamp: number;
}
```

## Room

```ts
export interface GameRoom {
  id: string;
  phase: GamePhase;
  players: Player[];
  tableRank: "ACE" | "KING" | "QUEEN" | null;
  deck: Card[];
  discardPile: Card[];
  currentTurnPlayerId: string | null;
  challengePlayerId: string | null;
  lastMove: PlayedMove | null;
  winnerId: string | null;
  settings: RoomSettings;
}
```

## Room Settings

```ts
export interface RoomSettings {
  maxPlayers: 4;
  minPlayers: 3;
  turnSeconds: number;
  cardsPerPlayer: 5;
  maxCardsPerPlay: 3;
}
```

---

# 8. Backend Responsibilities

The backend should be authoritative.

It should handle:

- Room creation.
- Player joining.
- Player leaving.
- Seat assignment.
- Host permissions.
- Starting game.
- Shuffling and dealing.
- Validating turns.
- Validating card ownership.
- Resolving liar calls.
- Resolving roulette.
- Broadcasting safe public state.
- Sending private hands only to the correct player.

---

# 9. Socket Events

## Client to Server Events

```ts
"room:create"
"room:join"
"room:leave"
"game:start"
"game:playCards"
"game:callLiar"
"game:requestState"
"player:updateName"
```

## Server to Client Events

```ts
"room:created"
"room:joined"
"room:error"
"game:state"
"game:privateHand"
"game:cardsPlayed"
"game:liarRevealed"
"game:rouletteResult"
"game:roundStarted"
"game:gameOver"
"player:joined"
"player:left"
```

---

# 10. Example Socket Flow

## Create Room

Client emits:

```ts
socket.emit("room:create", {
  playerName: "Alex"
});
```

Server responds:

```ts
socket.emit("room:created", {
  roomId: "ABCD12",
  playerId: "p1"
});
```

## Join Room

Client emits:

```ts
socket.emit("room:join", {
  roomId: "ABCD12",
  playerName: "Sam"
});
```

Server broadcasts:

```ts
io.to(roomId).emit("game:state", publicRoomState);
```

## Start Game

Host emits:

```ts
socket.emit("game:start", {
  roomId: "ABCD12"
});
```

Server validates:

```txt
Is host?
Are there 3–4 players?
Is room in lobby?
```

Then broadcasts:

```ts
io.to(roomId).emit("game:roundStarted", publicState);
```

And sends private hands:

```ts
socket.to(player.socketId).emit("game:privateHand", player.hand);
```

## Play Cards

Client emits:

```ts
socket.emit("game:playCards", {
  roomId: "ABCD12",
  cardIds: ["card_1", "card_2"]
});
```

Server validates:

```txt
Is this player's turn?
Does player own these cards?
Are 1–3 cards selected?
Is player alive?
```

Then updates state and broadcasts:

```ts
io.to(roomId).emit("game:cardsPlayed", {
  playerId,
  count: 2,
  declaredRank: room.tableRank
});
```

Important:

```txt
Do not reveal actual card ranks yet.
```

## Call Liar

Client emits:

```ts
socket.emit("game:callLiar", {
  roomId: "ABCD12"
});
```

Server validates:

```txt
Is this the challenge player?
Is there a last move?
```

Then resolves truth/lie.

---

# 11. Public vs Private Game State

This is very important.

## Public State

Every player can see:

```ts
{
  roomId,
  phase,
  tableRank,
  players: [
    {
      id,
      name,
      seatIndex,
      isHost,
      isConnected,
      isAlive,
      cardCount,
      rouletteChamberDisplay
    }
  ],
  currentTurnPlayerId,
  challengePlayerId,
  lastMove: {
    playerId,
    cardCount,
    declaredRank
  },
  discardCount,
  winnerId
}
```

## Private State

Only the individual player receives:

```ts
{
  hand: Card[]
}
```

Never broadcast all player hands to everyone.

---

# 12. Frontend Pages

## Pages

```txt
Home Page
Create Room Page
Join Room Page
Lobby Page
Game Page
Game Over Page
```

Can be routed like:

```txt
/
/join/:roomId
/room/:roomId
/game/:roomId
```

---

# 13. Top-Down Game UI Design

## Main Visual Layout

The game screen should fill the browser:

```css
width: 100vw;
height: 100vh;
```

Use a top-down table in the center.

Example layout:

```txt
-------------------------------------------------
|                 Player 2                      |
|                                               |
|      Player 3        TABLE        Player 1    |
|                                               |
|                 You / Player 4                |
-------------------------------------------------
```

For 3 players:

```txt
-------------------------------------------------
|                 Player 2                      |
|                                               |
|      Player 3        TABLE                    |
|                                               |
|                 You / Player 1                |
-------------------------------------------------
```

## Components

```txt
GameBoard
  TableSurface
  PlayerSeat
  OpponentHand
  LocalPlayerHand
  CenterPile
  TableRankBadge
  ActionPanel
  GameLog
  GifOverlay
  FullscreenButton
```

---

# 14. Frontend Component Structure

Recommended structure:

```txt
frontend/src
  app/
    App.tsx
    router.tsx

  pages/
    HomePage.tsx
    LobbyPage.tsx
    GamePage.tsx

  components/
    layout/
      FullscreenLayout.tsx
      FullscreenButton.tsx

    lobby/
      RoomCodeBox.tsx
      PlayerLobbyList.tsx
      StartGameButton.tsx

    game/
      GameBoard.tsx
      TableSurface.tsx
      PlayerSeat.tsx
      PlayerAvatar.tsx
      OpponentHand.tsx
      LocalPlayerHand.tsx
      CardView.tsx
      CenterPile.tsx
      TableRankBadge.tsx
      ActionPanel.tsx
      TurnIndicator.tsx
      GameLog.tsx
      GifOverlay.tsx
      RoulettePanel.tsx

  hooks/
    useSocket.ts
    useGameActions.ts
    useFullscreen.ts
    useSelectedCards.ts

  stores/
    gameStore.ts
    connectionStore.ts

  services/
    socketClient.ts

  types/
    game.types.ts
    socket.types.ts

  utils/
    seatPosition.ts
    cardDisplay.ts
```

---

# 15. Backend Folder Structure

Recommended backend structure:

```txt
backend/src
  index.ts
  server.ts

  config/
    env.ts
    cors.ts

  socket/
    socketServer.ts
    registerRoomHandlers.ts
    registerGameHandlers.ts

  domain/
    entities/
      Card.ts
      Player.ts
      Room.ts

    valueObjects/
      RouletteState.ts

    rules/
      DeckFactory.ts
      ShuffleService.ts
      LiarDeckRules.ts
      RouletteService.ts
      TurnService.ts

  application/
    RoomService.ts
    GameService.ts
    PlayerService.ts

  infrastructure/
    repositories/
      InMemoryRoomRepository.ts

    timers/
      InMemoryTurnTimer.ts

  dto/
    clientEvents.ts
    serverEvents.ts
    publicState.ts

  validation/
    roomSchemas.ts
    gameSchemas.ts

  utils/
    ids.ts
    errors.ts
```

---

# 16. Monorepo Folder Structure

At project root:

```txt
liars-bar-web/
  package.json
  tsconfig.base.json
  README.md
  render.yaml

  shared/
    src/
      game.types.ts
      socket.types.ts
      constants.ts

  frontend/
    package.json
    vite.config.ts
    src/
    public/
      gifs/
        safe.gif
        shot.gif

  backend/
    package.json
    tsconfig.json
    src/
```

Using a `shared` folder is useful because both frontend and backend can use the same TypeScript types.

---

# 17. GIF Integration Plan

Place your two GIFs here:

```txt
frontend/public/gifs/safe.gif
frontend/public/gifs/shot.gif
```

Use them like:

```tsx
<img src="/gifs/safe.gif" />
<img src="/gifs/shot.gif" />
```

## GifOverlay Component

Purpose:

- Show animation on roulette result.
- Block game actions while animation plays.
- Show player name and outcome.

Example behavior:

```txt
Player Alex pulls trigger...
[show suspense text]
If safe:
  show safe.gif for 2–3 seconds
If shot:
  show shot.gif for 2–3 seconds
Then hide overlay
```

## Event That Triggers It

Backend emits:

```ts
"game:rouletteResult"
```

Payload:

```ts
{
  playerId: string;
  playerName: string;
  result: "SAFE" | "SHOT";
  chamberIndex: number;
  isEliminated: boolean;
}
```

Frontend listens and displays correct GIF.

---

# 18. Card Design

For colorful top-down style, use custom CSS cards instead of image assets.

Example card styling:

```txt
Ace: red/gold
King: purple/gold
Queen: blue/silver
Joker: green/neon
```

Each card component should support:

```ts
<CardView
  card={card}
  selected={selected}
  hidden={false}
  disabled={false}
  onClick={handleClick}
/>
```

Opponent cards are shown face-down:

```tsx
<CardBack />
```

---

# 19. Mouse Controls

## Local Player

Player can:

- Click cards to select/deselect.
- Click “Play Selected Cards”.
- Click “Call Liar” when allowed.
- Click “Fullscreen”.
- Copy room code.
- Leave room.

## Action Button Rules

Show `Play Cards` only if:

```txt
game phase is WAITING_FOR_PLAY
and currentTurnPlayerId === myPlayerId
and selectedCards.length between 1 and 3
```

Show `Call Liar` only if:

```txt
game phase is WAITING_FOR_CHALLENGE
and challengePlayerId === myPlayerId
```

---

# 20. Backend Game Services

## RoomService

Responsibilities:

```txt
Create room
Join room
Leave room
Find room by ID
Assign seats
Transfer host if host leaves
```

## GameService

Responsibilities:

```txt
Start game
Start round
Deal cards
Handle play cards
Handle call liar
Progress turns
End game
```

## LiarDeckRules

Responsibilities:

```txt
Create deck
Choose table rank
Check whether played cards are truthful
Find next living player
Validate card play count
```

## RouletteService

Responsibilities:

```txt
Create roulette state
Pull trigger
Determine safe or shot
Reset roulette if needed
```

## PublicStateMapper

Responsibilities:

```txt
Convert internal room state into public-safe state
Hide private cards
Expose only card counts for opponents
```

---

# 21. SOLID Principle Usage

## Single Responsibility Principle

Each class/service should have one job.

Example:

```txt
RouletteService only handles roulette.
DeckFactory only creates decks.
GameService coordinates gameplay.
RoomService manages rooms.
```

## Open/Closed Principle

Rules should be extendable without rewriting the whole game.

Example:

```ts
interface GameRules {
  createDeck(): Card[];
  isTruthful(move: PlayedMove, tableRank: CardRank): boolean;
}
```

Later you can add:

```txt
BasicLiarDeckRules
DevilCardRules
LiarDiceRules
```

without rewriting socket handlers.

## Liskov Substitution Principle

Any rules implementation should work anywhere `GameRules` is expected.

```ts
class BasicLiarDeckRules implements GameRules {}
class DevilLiarDeckRules implements GameRules {}
```

## Interface Segregation Principle

Do not make huge interfaces.

Better:

```ts
interface RoomRepository {
  getRoom(id: string): GameRoom | null;
  saveRoom(room: GameRoom): void;
}

interface RandomProvider {
  random(): number;
}
```

Instead of one giant `GameEngineInterface`.

## Dependency Inversion Principle

GameService should depend on abstractions, not concrete storage.

Good:

```ts
class GameService {
  constructor(
    private roomRepository: RoomRepository,
    private rules: GameRules,
    private rouletteService: RouletteService
  ) {}
}
```

Bad:

```ts
class GameService {
  private rooms = new Map();
}
```

---

# 22. Server-Side Validation Rules

The server must reject invalid actions.

Examples:

## Start Game

Reject if:

```txt
Player is not host
Room has fewer than 3 players
Room has more than 4 players
Game already started
```

## Play Cards

Reject if:

```txt
Wrong phase
Wrong player turn
Player is dead
Card IDs are not in player's hand
Selected card count is 0
Selected card count is greater than 3
```

## Call Liar

Reject if:

```txt
Wrong phase
No previous move exists
Caller is not challenge player
Caller is dead
```

---

# 23. Turn Timer

Recommended but optional for MVP.

Add a turn timer like:

```txt
45 seconds per turn
```

If player does not act:

- If waiting for play:
  - Auto-play first card.
- If waiting for challenge:
  - Auto-accept and continue.
  - Or auto-call liar, depending on your desired chaos.

Simpler option:

```txt
No timer in first MVP.
Add timer after base game works.
```

For multiplayer games, a timer is eventually important because one inactive player can block the whole game.

---

# 24. Reconnection Plan

For MVP:

- If a player disconnects, mark them as disconnected.
- Keep their seat for 60 seconds.
- If they reconnect using same room and player ID, restore them.
- If they do not reconnect, remove or eliminate them.

Simpler initial version:

```txt
Disconnected players remain in room.
Host can restart room if someone leaves.
```

Better version:

```txt
Store playerId in browser localStorage.
Allow reconnect.
```

Example:

```ts
localStorage.setItem("playerId", playerId);
localStorage.setItem("roomId", roomId);
```

---

# 25. Basic UI State Store

Use Zustand.

```ts
interface GameStore {
  roomId: string | null;
  myPlayerId: string | null;
  publicState: PublicGameState | null;
  hand: Card[];
  selectedCardIds: string[];
  lastRouletteResult: RouletteResult | null;

  setPublicState: (state: PublicGameState) => void;
  setHand: (hand: Card[]) => void;
  toggleCardSelection: (cardId: string) => void;
  clearSelection: () => void;
}
```

---

# 26. Styling Plan

Use CSS modules or regular CSS.

Recommended:

```txt
CSS Modules
```

Example:

```txt
GameBoard.module.css
CardView.module.css
PlayerSeat.module.css
```

## Visual Style

Use:

- Dark wooden table.
- Neon outlines.
- Colorful cards.
- Glowing current player indicator.
- Animated center pile.
- Bright action buttons.
- Fullscreen button top-right.
- Room code top-left.
- Game log bottom-left.

## Fullscreen Support

Use browser Fullscreen API:

```ts
document.documentElement.requestFullscreen();
document.exitFullscreen();
```

Create hook:

```ts
useFullscreen()
```

---

# 27. Testing Plan

## Backend Unit Tests

Use:

```txt
vitest
```

Test:

```txt
Deck has 20 cards
Deck has 6 Aces, 6 Kings, 6 Queens, 2 Jokers
Dealing gives each player 5 cards
Joker counts as truth
Liar detection works
Roulette safe result works
Roulette shot result eliminates player
Next living player calculation works
```

## Frontend Tests

Optional for MVP.

Test:

```txt
Card selection
Action buttons enabled/disabled correctly
GIF overlay appears on roulette result
```

## Manual Multiplayer Testing

Open 4 browser windows:

```txt
Window 1: Host
Window 2: Player 2
Window 3: Player 3
Window 4: Player 4
```

Test:

```txt
Create room
Join room
Start game
Play cards
Call liar
Safe GIF
Shot GIF
Elimination
Game over
```

---

# 28. Deployment Plan on Render

## Recommended Simple Render Setup

Use one service:

```txt
Render Web Service
```

Backend serves frontend.

## Build Steps

At root:

```json
{
  "scripts": {
    "install:all": "npm install --workspaces",
    "build": "npm run build --workspace frontend && npm run build --workspace backend",
    "start": "npm run start --workspace backend",
    "dev": "concurrently \"npm run dev --workspace backend\" \"npm run dev --workspace frontend\""
  }
}
```

## Backend Serves Frontend

In Express:

```ts
app.use(express.static(path.join(__dirname, "../../frontend/dist")));

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "../../frontend/dist/index.html"));
});
```

Socket.IO runs on the same server.

## Render Settings

```txt
Build Command:
npm install && npm run build

Start Command:
npm start
```

## Environment Variables

```txt
NODE_ENV=production
PORT=10000
CLIENT_ORIGIN=https://your-render-app.onrender.com
```

For same-origin deployment, CORS is simpler.

---

# 29. Suggested Development Phases

## Phase 1: Project Setup

Tasks:

```txt
Create monorepo
Set up frontend Vite React TypeScript
Set up backend Express TypeScript
Set up Socket.IO
Create shared types
Add linting/formatting
```

Deliverable:

```txt
Client connects to server through Socket.IO
```

---

## Phase 2: Room and Lobby System

Tasks:

```txt
Create room
Join room
Leave room
Show player list
Assign host
Host starts game
Validate 3–4 players
```

Deliverable:

```txt
Players can create/join a lobby and start game
```

---

## Phase 3: Core Game Engine

Tasks:

```txt
Create deck
Shuffle deck
Deal 5 cards
Choose table rank
Track turns
Allow player to play cards
Allow next player to call liar
Reveal cards
Resolve truth/lie
```

Deliverable:

```txt
Playable card bluffing loop without roulette animation
```

---

## Phase 4: Roulette System

Tasks:

```txt
Create roulette state per player
Pull trigger after liar resolution
Safe result
Shot result
Eliminate player
Detect winner
```

Deliverable:

```txt
Full game loop with elimination and winner
```

---

## Phase 5: Frontend Game Board

Tasks:

```txt
Top-down table layout
Player seats
Local hand
Opponent card backs
Center pile
Table rank display
Turn indicator
Action panel
Game log
```

Deliverable:

```txt
Game looks and feels playable
```

---

## Phase 6: GIF Effects and Polish

Tasks:

```txt
Add safe GIF
Add shot GIF
Add overlay animation
Add sound effects optionally
Add card movement animations
Add fullscreen button
Add responsive design
```

Deliverable:

```txt
Colorful fullscreenable game with outcome animations
```

---

## Phase 7: Deployment

Tasks:

```txt
Build production frontend
Serve frontend from backend
Deploy to Render
Test WebSocket connection
Test 3–4 players online
```

Deliverable:

```txt
Public playable website URL
```

---

# 30. MVP Acceptance Criteria

The MVP is complete when:

```txt
A user can create a room.
Other users can join with room code.
Game starts only with 3–4 players.
Each player gets 5 private cards.
Table rank is displayed.
Current player can select and play cards.
Next player can call liar.
Server reveals previous cards after liar call.
Correct penalty player is chosen.
Roulette safe result shows safe GIF.
Roulette shot result shows shot GIF and eliminates player.
Game continues until one player remains.
Winner is displayed.
Game works on Render deployment.
```

---

# 31. Future Improvements

After MVP, you can add:

```txt
Player avatars
Sound effects
Chat or emoji reactions
Turn timer
Reconnect support
Private room links
Spectator mode
Better card animations
Devil card mode
Liar’s Dice mode
Ranking system
Accounts/login
Persistent stats
Mobile layout
Custom room settings
```

---

# 32. Final Recommendation

Use this stack:

```txt
React + TypeScript + Vite
Node.js + Express + Socket.IO + TypeScript
Single Render Web Service
In-memory game rooms for MVP
```

Build the game in this order:

```txt
1. Multiplayer room system
2. Server-side game engine
3. Basic playable UI
4. Roulette penalty system
5. GIF overlays
6. Fullscreen colorful top-down polish
7. Render deployment
```

The most important architectural decision is:

```txt
Backend must be authoritative.
Frontend should only display state and send player intentions.
```

That will prevent cheating, make multiplayer synchronization easier, and keep the game logic clean.
