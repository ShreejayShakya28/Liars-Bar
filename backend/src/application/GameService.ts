import type { Card, GameRoom, RouletteResult } from "shared";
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

  startRound(room: GameRoom, afterPlayerId?: string) {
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

    if (afterPlayerId) {
      const afterIndex = room.players.findIndex((p) => p.id === afterPlayerId);
      const n = room.players.length;
      let firstPlayerId: string | null = null;
      for (let i = 1; i <= n; i++) {
        const idx = (afterIndex + i) % n;
        if (room.players[idx].isAlive) {
          firstPlayerId = room.players[idx].id;
          break;
        }
      }
      room.currentTurnPlayerId = firstPlayerId ?? alivePlayers[0].id;
    } else {
      room.currentTurnPlayerId = alivePlayers[0].id;
    }

    room.challengePlayerId = null;
    room.phase = "WAITING_FOR_PLAY";

    this.repo.saveRoom(room);
  }

  playCards(
    roomId: string,
    socketId: string,
    cardIds: string[]
  ): { room: GameRoom; playedCards: Card[]; emptiedHand: boolean; won: boolean } {
    const room = this.repo.getRoom(roomId);
    if (!room) throw new Error("Room not found");

    const isValidPhase =
      room.phase === "WAITING_FOR_PLAY" ||
      room.phase === "WAITING_FOR_CHALLENGE";
    if (!isValidPhase)
      throw new Error("Not the right phase to play cards");

    const player = room.players.find((p) => p.socketId === socketId);
    if (!player) throw new Error("Player not in room");
    if (!player.isAlive) throw new Error("You are dead");

    if (room.phase === "WAITING_FOR_PLAY") {
      if (room.currentTurnPlayerId !== player.id)
        throw new Error("Not your turn");
    } else {
      if (room.challengePlayerId !== player.id)
        throw new Error("You must call liar or it's not your turn");
    }

    if (cardIds.length < 1 || cardIds.length > 3)
      throw new Error("Must play 1–3 cards");

    const playedCards: Card[] = [];
    for (const cid of cardIds) {
      const idx = player.hand.findIndex((c) => c.id === cid);
      if (idx === -1) throw new Error(`Card ${cid} not in your hand`);
      playedCards.push(...player.hand.splice(idx, 1));
    }

    room.discardPile.push(...playedCards);

    const emptiedHand = player.hand.length === 0;

    if (emptiedHand) {
      room.lastMove = {
        playerId: player.id,
        cards: playedCards,
        declaredRank: room.tableRank!,
        timestamp: Date.now(),
      };
      room.phase = "GAME_OVER";
      room.winnerId = player.id;
      this.repo.saveRoom(room);
      return { room, playedCards, emptiedHand: true, won: true };
    }

    room.lastMove = {
      playerId: player.id,
      cards: playedCards,
      declaredRank: room.tableRank!,
      timestamp: Date.now(),
    };

    const nextPlayerId = this.liarDeckRules.findNextLivingPlayer(
      room.players,
      player.id
    );
    room.currentTurnPlayerId = player.id;
    room.challengePlayerId = nextPlayerId;
    room.phase = "WAITING_FOR_CHALLENGE";

    this.repo.saveRoom(room);
    return { room, playedCards, emptiedHand: false, won: false };
  }

  callLiar(roomId: string, socketId: string): {
    room: GameRoom;
    callerId: string;
    targetId: string;
    revealedCards: Card[];
    wasTruthful: boolean;
    roulettePlayerId: string;
    rouletteResult: RouletteResult;
    rouletteLandingIndex: number;
    isEliminated: boolean;
    deathSegments: number;
  } {
    const room = this.repo.getRoom(roomId);
    if (!room) throw new Error("Room not found");
    if (room.phase !== "WAITING_FOR_CHALLENGE")
      throw new Error("Not the right phase to call liar");
    if (!room.lastMove) throw new Error("No cards to challenge");

    const caller = room.players.find((p) => p.socketId === socketId);
    if (!caller) throw new Error("Player not in room");
    if (room.challengePlayerId !== caller.id)
      throw new Error("You cannot call liar right now");
    if (!caller.isAlive) throw new Error("You are dead");

    const revealedCards = [...room.lastMove.cards];
    const wasTruthful = this.liarDeckRules.isTruthful(room.lastMove);

    const targetId = room.lastMove.playerId;
    const liarId = wasTruthful ? caller.id : targetId;

    room.phase = "RESOLVING_LIAR";
    this.repo.saveRoom(room);

    const liar = room.players.find((p) => p.id === liarId)!;
    const preDeathSegments = liar.roulette.deathSegments;
    const { result, newState, landingIndex } = this.rouletteService.pullTrigger(
      liar.roulette
    );
    liar.roulette = newState;

    const isEliminated = result === "SHOT";
    if (isEliminated) {
      liar.isAlive = false;
      liar.hand = [];

      const alive = room.players.filter((p) => p.isAlive);
      if (alive.length <= 1) {
        room.phase = "GAME_OVER";
        room.winnerId = alive[0]?.id ?? null;
        this.repo.saveRoom(room);
        return {
          room,
          callerId: caller.id,
          targetId,
          revealedCards,
          wasTruthful,
          roulettePlayerId: liarId,
          rouletteResult: result,
          rouletteLandingIndex: landingIndex,
          isEliminated,
          deathSegments: preDeathSegments,
        };
      }
    }

    room.lastMove = null;
    room.phase = "WAITING_FOR_PLAY";
    room.challengePlayerId = null;
    room.currentTurnPlayerId = this.liarDeckRules.findNextLivingPlayer(
      room.players,
      liarId
    );
    this.repo.saveRoom(room);

    return {
      room,
      callerId: caller.id,
      targetId,
      revealedCards,
      wasTruthful,
      roulettePlayerId: liarId,
      rouletteResult: result,
      rouletteLandingIndex: landingIndex,
      isEliminated,
      deathSegments: preDeathSegments,
    };
  }

  playAgain(roomId: string): GameRoom {
    const room = this.repo.getRoom(roomId);
    if (!room) throw new Error("Room not found");

    for (const p of room.players) {
      p.isAlive = true;
      p.hand = [];
      p.roulette = this.rouletteService.createState();
    }

    this.startRound(room);
    return room;
  }
}

export const gameService = new GameService(
  roomRepository,
  new DeckFactory(),
  new ShuffleService(),
  new LiarDeckRules(),
  new RouletteService()
);
