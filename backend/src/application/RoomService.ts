import { nanoid } from "nanoid";
import { roomRepository } from "../infrastructure/repositories/InMemoryRoomRepository.js";
import type { GameRoom, Player, PublicGameState, RoomSettings } from "shared";

const DEFAULT_SETTINGS: RoomSettings = {
  maxPlayers: 4,
  minPlayers: 3,
  turnSeconds: 45,
  cardsPerPlayer: 5,
  maxCardsPerPlay: 3,
};

class RoomService {
  constructor(private repo: typeof roomRepository) {}

  createRoom(playerName: string, socketId: string) {
    const room: GameRoom = {
      id: nanoid(6).toUpperCase(),
      phase: "LOBBY",
      players: [],
      tableRank: null,
      deck: [],
      discardPile: [],
      currentTurnPlayerId: null,
      challengePlayerId: null,
      lastMove: null,
      winnerId: null,
      settings: { ...DEFAULT_SETTINGS },
    };

    const player: Player = {
      id: nanoid(8),
      socketId,
      name: playerName,
      seatIndex: 0,
      isHost: true,
      isConnected: true,
      isAlive: true,
      hand: [],
      roulette: {
        bulletIndex: Math.floor(Math.random() * 6),
        currentIndex: 0,
        chamberCount: 6,
      },
    };

    room.players.push(player);
    this.repo.saveRoom(room);
    return { room, player };
  }

  joinRoom(roomId: string, playerName: string, socketId: string) {
    const room = this.repo.getRoom(roomId);
    if (!room) throw new Error("Room not found");
    if (room.phase !== "LOBBY") throw new Error("Game already in progress");
    if (room.players.length >= room.settings.maxPlayers) {
      throw new Error("Room is full");
    }

    const takenSeats = new Set(room.players.map((p) => p.seatIndex));
    let seatIndex = 0;
    while (takenSeats.has(seatIndex)) seatIndex++;

    const player: Player = {
      id: nanoid(8),
      socketId,
      name: playerName,
      seatIndex,
      isHost: false,
      isConnected: true,
      isAlive: true,
      hand: [],
      roulette: {
        bulletIndex: Math.floor(Math.random() * 6),
        currentIndex: 0,
        chamberCount: 6,
      },
    };

    room.players.push(player);
    this.repo.saveRoom(room);
    return player;
  }

  leaveRoom(roomId: string, socketId: string) {
    const room = this.repo.getRoom(roomId);
    if (!room) throw new Error("Room not found");

    const index = room.players.findIndex((p) => p.socketId === socketId);
    if (index === -1) return null;

    const [leaving] = room.players.splice(index, 1);

    if (room.players.length > 0 && leaving.isHost) {
      room.players[0].isHost = true;
    }

    this.repo.saveRoom(room);
    return { playerId: leaving.id, playerName: leaving.name };
  }

  getRoom(roomId: string): GameRoom | null {
    return this.repo.getRoom(roomId);
  }

  getPublicState(roomId: string): PublicGameState {
    const room = this.repo.getRoom(roomId);
    if (!room) throw new Error("Room not found");

    return {
      roomId: room.id,
      phase: room.phase,
      tableRank: room.tableRank,
      players: room.players.map((p) => ({
        id: p.id,
        name: p.name,
        seatIndex: p.seatIndex,
        isHost: p.isHost,
        isConnected: p.isConnected,
        isAlive: p.isAlive,
        cardCount: p.hand.length,
        rouletteChamberDisplay: p.roulette.currentIndex,
      })),
      currentTurnPlayerId: room.currentTurnPlayerId,
      challengePlayerId: room.challengePlayerId,
      lastMove: room.lastMove
        ? {
            playerId: room.lastMove.playerId,
            cardCount: room.lastMove.cards.length,
            declaredRank: room.lastMove.declaredRank,
          }
        : null,
      discardCount: room.discardPile.length,
      winnerId: room.winnerId,
    };
  }
}

export const roomService = new RoomService(roomRepository);
