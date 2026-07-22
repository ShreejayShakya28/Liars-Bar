import type { GamePhase } from "shared";

export class TurnService {
  isValidPlayPhase(phase: GamePhase): boolean {
    return phase === "WAITING_FOR_PLAY";
  }

  isValidChallengePhase(phase: GamePhase): boolean {
    return phase === "WAITING_FOR_CHALLENGE";
  }
}
