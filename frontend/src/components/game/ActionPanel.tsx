import type { GamePhase } from "shared";
import styles from "./ActionPanel.module.css";

interface ActionPanelProps {
  phase: GamePhase;
  isMyTurn: boolean;
  canChallenge: boolean;
  selectedCount: number;
  onPlayCards: () => void;
  onCallLiar: () => void;
}

export function ActionPanel({
  phase,
  isMyTurn,
  canChallenge,
  selectedCount,
  onPlayCards,
  onCallLiar,
}: ActionPanelProps) {
  const canPlay =
    phase === "WAITING_FOR_PLAY" &&
    isMyTurn &&
    selectedCount >= 1 &&
    selectedCount <= 3;

  const showLiar =
    phase === "WAITING_FOR_CHALLENGE" && canChallenge;

  return (
    <div className={styles.panel}>
      {canPlay && (
        <button
          className={styles.playBtn}
          onClick={onPlayCards}
          type="button"
        >
          Play {selectedCount} Card{selectedCount > 1 ? "s" : ""}
        </button>
      )}
      {showLiar && (
        <button className={styles.liarBtn} onClick={onCallLiar} type="button">
          Call Liar!
        </button>
      )}
      {phase === "WAITING_FOR_PLAY" && isMyTurn && selectedCount === 0 && (
        <p className={styles.hint}>Select 1–3 cards to play</p>
      )}
    </div>
  );
}
