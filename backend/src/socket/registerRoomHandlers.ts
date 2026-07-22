import type { Server as SocketIOServer, Socket } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents } from "shared";
import { roomService } from "../application/RoomService.js";

export function registerRoomHandlers(
  io: SocketIOServer<ClientToServerEvents, ServerToClientEvents>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents>
) {
  socket.on("room:create", ({ playerName }) => {
    const { room, player } = roomService.createRoom(playerName, socket.id);
    socket.join(room.id);
    io.to(room.id).emit("game:state", roomService.getPublicState(room.id));
    socket.emit("room:created", { roomId: room.id, playerId: player.id });
  });

  socket.on("room:join", ({ roomId, playerName }) => {
    try {
      const player = roomService.joinRoom(roomId, playerName, socket.id);
      socket.join(roomId);
      io.to(roomId).emit("player:joined", {
        playerId: player.id,
        playerName: player.name,
      });
      io.to(roomId).emit("game:state", roomService.getPublicState(roomId));
      socket.emit("room:joined", { roomId, playerId: player.id });
    } catch (err: any) {
      socket.emit("room:error", { message: err.message });
    }
  });

  socket.on("room:leave", ({ roomId }) => {
    try {
      const result = roomService.leaveRoom(roomId, socket.id);
      if (result) {
        io.to(roomId).emit("player:left", {
          playerId: result.playerId,
          playerName: result.playerName,
        });
        io.to(roomId).emit("game:state", roomService.getPublicState(roomId));
      }
      socket.leave(roomId);
    } catch (err: any) {
      socket.emit("room:error", { message: err.message });
    }
  });
}
