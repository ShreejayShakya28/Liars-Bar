import type { Player } from "shared";

export class PlayerService {
  findPlayerBySocketId(players: Player[], socketId: string) {
    return players.find((p) => p.socketId === socketId) || null;
  }

  findPlayerById(players: Player[], playerId: string) {
    return players.find((p) => p.id === playerId) || null;
  }
}
