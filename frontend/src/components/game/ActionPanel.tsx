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
  const canPlayDuringTurn =
    phase === "WAITING_FOR_PLAY" && isMyTurn;

  const canPlayDuringChallenge =
    phase === "WAITING_FOR_CHALLENGE" && canChallenge;

  const canPlay =
    (canPlayDuringTurn || canPlayDuringChallenge) &&
    selectedCount >= 1 &&
    selectedCount <= 3;

  const showLiar =
    phase === "WAITING_FOR_CHALLENGE" && canChallenge;

  const isSelectingTurn =
    canPlayDuringTurn && selectedCount === 0;

  const isSelectingChallenge =
    canPlayDuringChallenge && selectedCount === 0;

  return (
    <div className={styles.panel}>
      {isSelectingTurn && (
        <p className={styles.hint}>Select 1–3 cards to play</p>
      )}
      {isSelectingChallenge && (
        <p className={styles.hint}>
          Select cards to accept &amp; continue, or call liar
        </p>
      )}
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
    </div>
  );
}
