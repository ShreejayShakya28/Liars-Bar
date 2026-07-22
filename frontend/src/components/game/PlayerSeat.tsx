import type { PublicPlayer } from "shared";
import styles from "./PlayerSeat.module.css";

interface PlayerSeatProps {
  player: PublicPlayer;
  position: "top" | "left" | "right" | "bottom";
  isCurrentTurn: boolean;
  isLocal: boolean;
  cardCount: number;
}

export function PlayerSeat({
  player,
  position,
  isCurrentTurn,
  isLocal,
  cardCount,
}: PlayerSeatProps) {
  const posClass = styles[position];
  const name = isLocal ? `${player.name} (You)` : player.name;

  return (
    <div
      className={`${styles.seat} ${posClass} ${isCurrentTurn ? styles.active : ""} ${!player.isAlive ? styles.dead : ""}`}
    >
      <div className={styles.avatar}>
        <span>{player.isAlive ? name[0] : "💀"}</span>
      </div>
      <div className={styles.info}>
        <span className={styles.name}>{name}</span>
        <span className={styles.detail}>
          {!player.isAlive
            ? "Dead"
            : `${cardCount} cards`}
        </span>
      </div>
    </div>
  );
}
