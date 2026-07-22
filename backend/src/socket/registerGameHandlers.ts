import type { Server as SocketIOServer, Socket } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents } from "shared";
import { roomService } from "../application/RoomService.js";
import { gameService } from "../application/GameService.js";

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
          console.log(
            `Sending ${player.hand.length} cards to ${player.name} (${player.socketId})`
          );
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
    console.log(`Play cards in room ${roomId} by ${socket.id}`);
  });

  socket.on("game:callLiar", ({ roomId }) => {
    console.log(`Call liar in room ${roomId} by ${socket.id}`);
  });

  socket.on("game:requestState", ({ roomId }) => {
    try {
      const state = roomService.getPublicState(roomId);
      socket.emit("game:state", state);
    } catch (err: any) {
      socket.emit("room:error", { message: err.message });
    }
  });
}
