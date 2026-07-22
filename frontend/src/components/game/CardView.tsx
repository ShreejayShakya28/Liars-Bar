import type { Card } from "shared";
import styles from "./CardView.module.css";

interface CardViewProps {
  card: Card;
  selected?: boolean;
  hidden?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

const rankSymbols: Record<string, string> = {
  ACE: "A",
  KING: "K",
  QUEEN: "Q",
  JOKER: "J",
};

const rankColors: Record<string, string> = {
  ACE: "#e94560",
  KING: "#b44dff",
  QUEEN: "#4da6ff",
  JOKER: "#39ff14",
};

export function CardView({
  card,
  selected = false,
  hidden = false,
  disabled = false,
  onClick,
}: CardViewProps) {
  const color = rankColors[card.rank] ?? "#888";

  if (hidden) {
    return <div className={`${styles.card} ${styles.back}`} />;
  }

  return (
    <button
      className={`${styles.card} ${selected ? styles.selected : ""} ${disabled ? styles.disabled : ""}`}
      style={{
        borderColor: color,
        boxShadow: selected ? `0 0 12px ${color}` : undefined,
      }}
      onClick={onClick}
      disabled={disabled}
      type="button"
    >
      <span className={styles.rank} style={{ color }}>
        {rankSymbols[card.rank]}
      </span>
      <span className={styles.suit} style={{ color }}>
        {card.rank === "ACE"
          ? "♠"
          : card.rank === "KING"
            ? "♛"
            : card.rank === "QUEEN"
              ? "♡"
              : "★"}
      </span>
    </button>
  );
}
