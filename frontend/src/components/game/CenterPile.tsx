import styles from "./CenterPile.module.css";

interface CenterPileProps {
  cardCount: number;
  lastPlayerName?: string;
}

export function CenterPile({ cardCount, lastPlayerName }: CenterPileProps) {
  return (
    <div className={styles.pile}>
      {cardCount > 0 ? (
        <>
          <div className={styles.stack}>
            {Array.from({ length: Math.min(cardCount, 3) }).map((_, i) => (
              <div
                key={i}
                className={styles.placeholder}
                style={{
                  transform: `rotate(${(i - 1) * 8}deg)`,
                  zIndex: i,
                }}
              />
            ))}
          </div>
          <span className={styles.count}>{cardCount} card{cardCount > 1 ? "s" : ""}</span>
          {lastPlayerName && (
            <span className={styles.playedBy}>by {lastPlayerName}</span>
          )}
        </>
      ) : (
        <span className={styles.empty}>No cards played</span>
      )}
    </div>
  );
}
