import { z } from "zod";

export const createRoomSchema = z.object({
  playerName: z.string().min(1).max(20),
});

export const joinRoomSchema = z.object({
  roomId: z.string().length(6),
  playerName: z.string().min(1).max(20),
});

export const leaveRoomSchema = z.object({
  roomId: z.string().length(6),
});
