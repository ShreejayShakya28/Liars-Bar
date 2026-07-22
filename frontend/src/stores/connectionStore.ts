import { create } from "zustand";

interface ConnectionStore {
  isConnected: boolean;
  playerName: string;
  setConnected: (connected: boolean) => void;
  setPlayerName: (name: string) => void;
}

export const useConnectionStore = create<ConnectionStore>((set) => ({
  isConnected: false,
  playerName: "",
  setConnected: (connected) => set({ isConnected: connected }),
  setPlayerName: (name) => set({ playerName: name }),
}));
