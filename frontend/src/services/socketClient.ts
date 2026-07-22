import { io } from "socket.io-client";
import type { ClientToServerEvents, ServerToClientEvents } from "shared";

const URL = import.meta.env.VITE_SERVER_URL || "";

export const socket = io(URL, { autoConnect: false }) as import("socket.io-client").Socket<
  ServerToClientEvents,
  ClientToServerEvents
>;
