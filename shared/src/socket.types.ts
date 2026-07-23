import type { Card, CardRank, GamePhase, PublicGameState, RouletteResult, TableRank } from "./game.types.js";

export interface ClientToServerEvents {
  "room:create": (data: { playerName: string }) => void;
  "room:join": (data: { roomId: string; playerName: string }) => void;
  "room:leave": (data: { roomId: string }) => void;
  "game:start": (data: { roomId: string }) => void;
  "game:playCards": (data: { roomId: string; cardIds: string[] }) => void;
  "game:callLiar": (data: { roomId: string }) => void;
  "game:requestState": (data: { roomId: string }) => void;
  "player:updateName": (data: { roomId: string; name: string }) => void;
  "game:playAgain": (data: { roomId: string }) => void;
}

export interface ServerToClientEvents {
  "room:created": (data: { roomId: string; playerId: string }) => void;
  "room:joined": (data: { roomId: string; playerId: string }) => void;
  "room:error": (data: { message: string }) => void;
  "game:state": (data: PublicGameState) => void;
  "game:privateHand": (data: { hand: Card[] }) => void;
  "game:cardsPlayed": (data: { playerId: string; count: number; declaredRank: TableRank }) => void;
  "game:liarRevealed": (data: {
    callerId: string;
    targetId: string;
    cards: Card[];
    wasTruthful: boolean;
  }) => void;
  "game:rouletteResult": (data: {
    playerId: string;
    playerName: string;
    result: RouletteResult;
    chamberIndex: number;
    isEliminated: boolean;
    deathSegments: number;
  }) => void;
  "game:roundStarted": (data: PublicGameState) => void;
  "game:gameOver": (data: { winnerId: string; winnerName: string }) => void;
  "game:playAgainStatus": (data: {
    votedPlayerIds: string[];
    allVoted: boolean;
  }) => void;
  "game:playAgainStarted": (data: PublicGameState) => void;
  "player:joined": (data: { playerId: string; playerName: string }) => void;
  "player:left": (data: { playerId: string; playerName: string }) => void;
}
