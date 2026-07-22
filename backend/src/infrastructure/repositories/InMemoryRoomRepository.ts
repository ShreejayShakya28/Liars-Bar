import type { GameRoom } from "shared";

export class InMemoryRoomRepository {
  private rooms = new Map<string, GameRoom>();

  getRoom(id: string): GameRoom | null {
    return this.rooms.get(id) ?? null;
  }

  saveRoom(room: GameRoom): void {
    this.rooms.set(room.id, room);
  }

  deleteRoom(id: string): void {
    this.rooms.delete(id);
  }

  getAllRooms(): GameRoom[] {
    return Array.from(this.rooms.values());
  }
}

export const roomRepository = new InMemoryRoomRepository();
