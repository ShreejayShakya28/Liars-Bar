import { create } from "zustand";
import type { Card, PublicGameState, RouletteResult } from "shared";

interface LogEntry {
  id: string;
  text: string;
}

interface RouletteResultData {
  playerId: string;
  playerName: string;
  result: RouletteResult;
  chamberIndex: number;
  isEliminated: boolean;
  deathSegments: number;
}

interface RevealData {
  callerId: string;
  callerName: string;
  targetId: string;
  targetName: string;
  cards: Card[];
  wasTruthful: boolean;
}

interface GameStore {
  roomId: string | null;
  myPlayerId: string | null;
  publicState: PublicGameState | null;
  hand: Card[];
  selectedCardIds: string[];
  lastRouletteResult: RouletteResultData | null;
  lastReveal: RevealData | null;
  log: LogEntry[];
  playAgainVotedIds: string[];
  playAgainAllVoted: boolean;

  setPublicState: (state: PublicGameState) => void;
  setHand: (hand: Card[]) => void;
  toggleCardSelection: (cardId: string) => void;
  clearSelection: () => void;
  setRoomId: (id: string | null) => void;
  setMyPlayerId: (id: string | null) => void;
  setLastRouletteResult: (result: RouletteResultData | null) => void;
  setLastReveal: (data: RevealData | null) => void;
  addLog: (text: string) => void;
  setPlayAgainStatus: (votedIds: string[], allVoted: boolean) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  roomId: null,
  myPlayerId: null,
  publicState: null,
  hand: [],
  selectedCardIds: [],
  lastRouletteResult: null,
  lastReveal: null,
  log: [],
  playAgainVotedIds: [],
  playAgainAllVoted: false,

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
  setLastReveal: (data) => set({ lastReveal: data }),
  addLog: (text) =>
    set((s) => ({
      log: [...s.log, { id: crypto.randomUUID(), text }],
    })),
  setPlayAgainStatus: (votedIds, allVoted) =>
    set({ playAgainVotedIds: votedIds, playAgainAllVoted: allVoted }),
}));
