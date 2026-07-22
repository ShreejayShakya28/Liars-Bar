import { nanoid } from "nanoid";
import type { Card } from "shared";
import { DECK_CONFIG } from "shared";

export class DeckFactory {
  createDeck(): Card[] {
    const cards: Card[] = [];

    for (let i = 0; i < DECK_CONFIG.ACE_COUNT; i++) {
      cards.push({ id: nanoid(8), rank: "ACE" });
    }
    for (let i = 0; i < DECK_CONFIG.KING_COUNT; i++) {
      cards.push({ id: nanoid(8), rank: "KING" });
    }
    for (let i = 0; i < DECK_CONFIG.QUEEN_COUNT; i++) {
      cards.push({ id: nanoid(8), rank: "QUEEN" });
    }
    for (let i = 0; i < DECK_CONFIG.JOKER_COUNT; i++) {
      cards.push({ id: nanoid(8), rank: "JOKER" });
    }

    return cards;
  }
}
