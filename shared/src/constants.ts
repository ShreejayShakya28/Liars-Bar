export const DECK_CONFIG = {
  ACE_COUNT: 6,
  KING_COUNT: 6,
  QUEEN_COUNT: 6,
  JOKER_COUNT: 2,
  TOTAL_CARDS: 20,
} as const;

export const ROOM_SETTINGS = {
  MAX_PLAYERS: 4,
  MIN_PLAYERS: 3,
  TURN_SECONDS: 45,
  CARDS_PER_PLAYER: 5,
  MAX_CARDS_PER_PLAY: 3,
} as const;

export const ROULETTE_CONFIG = {
  CHAMBER_COUNT: 6,
} as const;
