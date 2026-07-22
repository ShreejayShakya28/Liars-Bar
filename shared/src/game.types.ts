export type CardRank = "ACE" | "KING" | "QUEEN" | "JOKER";
export type TableRank = "ACE" | "KING" | "QUEEN";
export type GamePhase =
  | "LOBBY"
  | "DEALING"
  | "WAITING_FOR_PLAY"
  | "WAITING_FOR_CHALLENGE"
  | "RESOLVING_LIAR"
  | "ROULETTE"
  | "ROUND_END"
  | "GAME_OVER";

export interface Card {
  id: string;
  rank: CardRank;
}

export interface RouletteState {
  bulletIndex: number;
  currentIndex: number;
  chamberCount: number;
}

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

export interface PlayedMove {
  playerId: string;
  cards: Card[];
  declaredRank: TableRank;
  timestamp: number;
}

export interface RoomSettings {
  maxPlayers: number;
  minPlayers: number;
  turnSeconds: number;
  cardsPerPlayer: number;
  maxCardsPerPlay: number;
}

export interface GameRoom {
  id: string;
  phase: GamePhase;
  players: Player[];
  tableRank: TableRank | null;
  deck: Card[];
  discardPile: Card[];
  currentTurnPlayerId: string | null;
  challengePlayerId: string | null;
  lastMove: PlayedMove | null;
  winnerId: string | null;
  settings: RoomSettings;
}

export interface PublicPlayer {
  id: string;
  name: string;
  seatIndex: number;
  isHost: boolean;
  isConnected: boolean;
  isAlive: boolean;
  cardCount: number;
  rouletteChamberDisplay: number;
}

export interface PublicGameState {
  roomId: string;
  phase: GamePhase;
  tableRank: TableRank | null;
  players: PublicPlayer[];
  currentTurnPlayerId: string | null;
  challengePlayerId: string | null;
  lastMove: {
    playerId: string;
    cardCount: number;
    declaredRank: TableRank;
  } | null;
  discardCount: number;
  winnerId: string | null;
}

export type RouletteResult = "SAFE" | "SHOT";
