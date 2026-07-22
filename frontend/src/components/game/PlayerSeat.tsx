import type { PublicPlayer } from "shared";
import styles from "./PlayerSeat.module.css";

interface PlayerSeatProps {
  player: PublicPlayer;
  position: "top" | "left" | "right" | "bottom";
  isCurrentTurn: boolean;
  isLocal: boolean;
  cardCount: number;
}

const seatColors = ["#e94560", "#4da6ff", "#b44dff", "#39ff14"];

export function PlayerSeat({
  player,
  position,
  isCurrentTurn,
  isLocal,
  cardCount,
}: PlayerSeatProps) {
  const posClass = styles[position];
  const name = isLocal ? `${player.name} (You)` : player.name;
  const color = seatColors[player.seatIndex % seatColors.length];

  return (
    <div
      className={`${styles.seat} ${posClass} ${isCurrentTurn ? styles.active : ""} ${!player.isAlive ? styles.dead : ""}`}
      style={
        isCurrentTurn
          ? { borderColor: color, boxShadow: `0 0 20px ${color}40` }
          : undefined
      }
    >
      <div className={styles.avatar} style={{ background: color }}>
        <span>{player.isAlive ? name[0].toUpperCase() : "💀"}</span>
      </div>
      <div className={styles.info}>
        <span className={styles.name}>{name}</span>
        <span className={styles.detail}>
          {!player.isAlive ? "Dead" : `${cardCount} cards`}
        </span>
      </div>
    </div>
  );
}
