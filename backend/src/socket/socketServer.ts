import { Server as SocketIOServer } from "socket.io";
import type { Server as HttpServer } from "node:http";
import type { ClientToServerEvents, ServerToClientEvents } from "shared";
import { registerRoomHandlers } from "./registerRoomHandlers.js";
import { registerGameHandlers } from "./registerGameHandlers.js";

export function createSocketServer(httpServer: HttpServer) {
  const io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents>(
    httpServer,
    {
      cors: { origin: "*", methods: ["GET", "POST"] },
    }
  );

  io.on("connection", (socket) => {
    console.log(`Player connected: ${socket.id}`);

    registerRoomHandlers(io, socket);
    registerGameHandlers(io, socket);

    socket.on("disconnect", () => {
      console.log(`Player disconnected: ${socket.id}`);
    });
  });

  return io;
}
