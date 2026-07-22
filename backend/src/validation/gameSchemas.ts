import { z } from "zod";

export const startGameSchema = z.object({
  roomId: z.string().length(6),
});

export const playCardsSchema = z.object({
  roomId: z.string().length(6),
  cardIds: z.array(z.string()).min(1).max(3),
});

export const callLiarSchema = z.object({
  roomId: z.string().length(6),
});
