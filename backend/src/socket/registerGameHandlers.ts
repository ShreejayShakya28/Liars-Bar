import type { Server as SocketIOServer, Socket } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents } from "shared";

export function registerGameHandlers(
  io: SocketIOServer<ClientToServerEvents, ServerToClientEvents>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents>
) {
  socket.on("game:start", ({ roomId }) => {
    console.log(`Game start requested for room ${roomId} by ${socket.id}`);
  });

  socket.on("game:playCards", ({ roomId, cardIds }) => {
    console.log(`Play cards in room ${roomId} by ${socket.id}`);
  });

  socket.on("game:callLiar", ({ roomId }) => {
    console.log(`Call liar in room ${roomId} by ${socket.id}`);
  });

  socket.on("game:requestState", ({ roomId }) => {
    console.log(`State requested for room ${roomId} by ${socket.id}`);
  });
}
