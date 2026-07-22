import type { Card, CardRank, PlayedMove, TableRank } from "shared";

export class LiarDeckRules {
  isTruthful(move: PlayedMove, tableRank: TableRank): boolean {
    return move.cards.every(
      (card) => card.rank === tableRank || card.rank === "JOKER"
    );
  }

  getTableRanks(): TableRank[] {
    return ["ACE", "KING", "QUEEN"];
  }

  pickTableRank(): TableRank {
    const ranks = this.getTableRanks();
    return ranks[Math.floor(Math.random() * ranks.length)];
  }

  findNextLivingPlayer(
    players: { id: string; isAlive: boolean }[],
    currentPlayerId: string
  ): string | null {
    const alive = players.filter((p) => p.isAlive);
    if (alive.length <= 1) return null;

    const currentIndex = alive.findIndex((p) => p.id === currentPlayerId);
    const nextIndex = (currentIndex + 1) % alive.length;
    return alive[nextIndex].id;
  }

  isValidPlayCount(count: number): boolean {
    return count >= 1 && count <= 3;
  }
}
