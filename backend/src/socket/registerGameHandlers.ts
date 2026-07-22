import type { Server as SocketIOServer, Socket } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents } from "shared";
import { roomService } from "../application/RoomService.js";
import { gameService } from "../application/GameService.js";

const playAgainVotes = new Map<string, Set<string>>();

export function registerGameHandlers(
  io: SocketIOServer<ClientToServerEvents, ServerToClientEvents>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents>
) {
  socket.on("game:start", ({ roomId }) => {
    try {
      const room = gameService.startGame(roomId, socket.id);

      const publicState = roomService.getPublicState(roomId);
      io.to(roomId).emit("game:state", publicState);
      io.to(roomId).emit("game:roundStarted", publicState);

      for (const player of room.players) {
        if (player.isAlive) {
          io.to(player.socketId).emit("game:privateHand", {
            hand: player.hand,
          });
        }
      }
    } catch (err: any) {
      socket.emit("room:error", { message: err.message });
    }
  });

  socket.on("game:playCards", ({ roomId, cardIds }) => {
    try {
      const result = gameService.playCards(roomId, socket.id, cardIds);
      const room = result.room;
      const player = room.players.find((p) => p.socketId === socket.id)!;

      io.to(roomId).emit("game:cardsPlayed", {
        playerId: player.id,
        count: result.playedCards.length,
        declaredRank: room.tableRank!,
      });

      const publicState = roomService.getPublicState(roomId);
      io.to(roomId).emit("game:state", publicState);

      if (result.won) {
        io.to(roomId).emit("game:gameOver", {
          winnerId: player.id,
          winnerName: player.name,
        });
      } else {
        io.to(player.socketId).emit("game:privateHand", {
          hand: player.hand,
        });
      }
    } catch (err: any) {
      socket.emit("room:error", { message: err.message });
    }
  });

  socket.on("game:callLiar", ({ roomId }) => {
    try {
      const result = gameService.callLiar(roomId, socket.id);
      const room = result.room;

      io.to(roomId).emit("game:liarRevealed", {
        callerId: result.callerId,
        targetId: result.targetId,
        cards: result.revealedCards,
        wasTruthful: result.wasTruthful,
      });

      const targetPlayer = room.players.find(
        (p) => p.id === result.targetId
      );

      io.to(roomId).emit("game:rouletteResult", {
        playerId: result.roulettePlayerId,
        playerName:
          room.players.find((p) => p.id === result.roulettePlayerId)
            ?.name ?? "",
        result: result.rouletteResult,
        chamberIndex: room.players.find(
          (p) => p.id === result.roulettePlayerId
        )?.roulette.currentIndex ?? 0,
        isEliminated: result.isEliminated,
      });

      const publicState = roomService.getPublicState(roomId);
      io.to(roomId).emit("game:state", publicState);

      if (room.phase === "GAME_OVER" && room.winnerId) {
        io.to(roomId).emit("game:gameOver", {
          winnerId: room.winnerId,
          winnerName:
            room.players.find((p) => p.id === room.winnerId)?.name ?? "",
        });
      } else if (room.phase === "WAITING_FOR_PLAY") {
        io.to(roomId).emit("game:roundStarted", publicState);
        for (const player of room.players) {
          if (player.isAlive) {
            io.to(player.socketId).emit("game:privateHand", {
              hand: player.hand,
            });
          }
        }
      }
    } catch (err: any) {
      socket.emit("room:error", { message: err.message });
    }
  });

  socket.on("game:requestState", ({ roomId }) => {
    try {
      const state = roomService.getPublicState(roomId);
      socket.emit("game:state", state);
    } catch (err: any) {
      socket.emit("room:error", { message: err.message });
    }
  });

  socket.on("game:playAgain", ({ roomId }) => {
    try {
      const room = roomService.getRoom(roomId);
      if (!room) throw new Error("Room not found");

      const player = room.players.find((p) => p.socketId === socket.id);
      if (!player) throw new Error("Player not in room");

      if (!playAgainVotes.has(roomId)) {
        playAgainVotes.set(roomId, new Set());
      }
      playAgainVotes.get(roomId)!.add(player.id);

      const votes = playAgainVotes.get(roomId)!;
      const allVoted =
        room.players.length > 0 &&
        room.players.every((p) => votes.has(p.id));

      io.to(roomId).emit("game:playAgainStatus", {
        votedPlayerIds: Array.from(votes),
        allVoted,
      });

      if (allVoted) {
        playAgainVotes.delete(roomId);
        const updatedRoom = gameService.playAgain(roomId);
        const publicState = roomService.getPublicState(roomId);

        io.to(roomId).emit("game:playAgainStarted", publicState);
        io.to(roomId).emit("game:roundStarted", publicState);
        io.to(roomId).emit("game:state", publicState);

        for (const p of updatedRoom.players) {
          io.to(p.socketId).emit("game:privateHand", {
            hand: p.hand,
          });
        }
      }
    } catch (err: any) {
      socket.emit("room:error", { message: err.message });
    }
  });
}
