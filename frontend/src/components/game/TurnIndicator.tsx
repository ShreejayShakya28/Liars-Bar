import styles from "./TurnIndicator.module.css";

interface TurnIndicatorProps {
  playerName?: string;
  isMyTurn: boolean;
  phase: string;
}

export function TurnIndicator({
  playerName,
  isMyTurn,
  phase,
}: TurnIndicatorProps) {
  if (phase === "ROULETTE") {
    return (
      <div className={styles.indicator}>
        <span>Russian roulette...</span>
      </div>
    );
  }

  if (phase === "GAME_OVER") {
    return null;
  }

  return (
    <div className={styles.indicator}>
      {isMyTurn ? (
        <span className={styles.yourTurn}>Your turn</span>
      ) : (
        <span>
          Waiting for <strong>{playerName}</strong>
        </span>
      )}
    </div>
  );
}
