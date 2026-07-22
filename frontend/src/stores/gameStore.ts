import { create } from "zustand";
import type { Card, PublicGameState, RouletteResult } from "shared";

interface RouletteResultData {
  playerId: string;
  playerName: string;
  result: RouletteResult;
  chamberIndex: number;
  isEliminated: boolean;
}

interface GameStore {
  roomId: string | null;
  myPlayerId: string | null;
  publicState: PublicGameState | null;
  hand: Card[];
  selectedCardIds: string[];
  lastRouletteResult: RouletteResultData | null;

  setPublicState: (state: PublicGameState) => void;
  setHand: (hand: Card[]) => void;
  toggleCardSelection: (cardId: string) => void;
  clearSelection: () => void;
  setRoomId: (id: string | null) => void;
  setMyPlayerId: (id: string | null) => void;
  setLastRouletteResult: (result: RouletteResultData | null) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  roomId: null,
  myPlayerId: null,
  publicState: null,
  hand: [],
  selectedCardIds: [],
  lastRouletteResult: null,

  setPublicState: (state) => set({ publicState: state }),
  setHand: (hand) => set({ hand }),
  toggleCardSelection: (cardId) =>
    set((s) => ({
      selectedCardIds: s.selectedCardIds.includes(cardId)
        ? s.selectedCardIds.filter((id) => id !== cardId)
        : [...s.selectedCardIds, cardId],
    })),
  clearSelection: () => set({ selectedCardIds: [] }),
  setRoomId: (id) => set({ roomId: id }),
  setMyPlayerId: (id) => set({ myPlayerId: id }),
  setLastRouletteResult: (result) => set({ lastRouletteResult: result }),
}));
