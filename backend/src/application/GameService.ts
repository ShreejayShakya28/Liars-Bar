import type { GameRoom } from "shared";
import { roomRepository } from "../infrastructure/repositories/InMemoryRoomRepository.js";
import { DeckFactory } from "../domain/rules/DeckFactory.js";
import { ShuffleService } from "../domain/rules/ShuffleService.js";
import { LiarDeckRules } from "../domain/rules/LiarDeckRules.js";
import { RouletteService } from "../domain/rules/RouletteService.js";

export class GameService {
  constructor(
    private repo: typeof roomRepository,
    private deckFactory: DeckFactory,
    private shuffleService: ShuffleService,
    private liarDeckRules: LiarDeckRules,
    private rouletteService: RouletteService
  ) {}

  startGame(roomId: string, socketId: string): GameRoom {
    const room = this.repo.getRoom(roomId);
    if (!room) throw new Error("Room not found");
    if (room.phase !== "LOBBY") throw new Error("Game already started");

    const host = room.players.find((p) => p.socketId === socketId);
    if (!host?.isHost) throw new Error("Only the host can start the game");

    const alive = room.players.filter((p) => p.isAlive);
    if (alive.length < 3)
      throw new Error("Need at least 3 players to start");
    if (alive.length > 4)
      throw new Error("Maximum 4 players allowed");

    this.startRound(room);
    return room;
  }

  startRound(room: GameRoom) {
    const deck = this.shuffleService.shuffle(this.deckFactory.createDeck());
    room.deck = deck;
    room.discardPile = [];
    room.lastMove = null;
    room.winnerId = null;

    const tableRank = this.liarDeckRules.pickTableRank();
    room.tableRank = tableRank;

    const alivePlayers = room.players.filter((p) => p.isAlive);
    const { cardsPerPlayer } = room.settings;

    for (const player of alivePlayers) {
      player.hand = deck.splice(0, cardsPerPlayer);
      player.roulette = this.rouletteService.createState();
    }

    room.deck = deck;

    const firstPlayer = alivePlayers[0];
    room.currentTurnPlayerId = firstPlayer.id;
    room.challengePlayerId = null;
    room.phase = "WAITING_FOR_PLAY";

    this.repo.saveRoom(room);
  }
}

export const gameService = new GameService(
  roomRepository,
  new DeckFactory(),
  new ShuffleService(),
  new LiarDeckRules(),
  new RouletteService()
);
