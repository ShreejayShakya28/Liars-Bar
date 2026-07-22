import type { TableRank } from "shared";
import styles from "./TableRankBadge.module.css";

interface TableRankBadgeProps {
  rank: TableRank | null;
}

const labels: Record<string, string> = {
  ACE: "Aces",
  KING: "Kings",
  QUEEN: "Queens",
};

const colors: Record<string, string> = {
  ACE: "#e94560",
  KING: "#b44dff",
  QUEEN: "#4da6ff",
};

export function TableRankBadge({ rank }: TableRankBadgeProps) {
  if (!rank) return null;

  return (
    <div className={styles.badge} style={{ borderColor: colors[rank] }}>
      <span className={styles.label}>Table</span>
      <span className={styles.rank} style={{ color: colors[rank] }}>
        {labels[rank]}
      </span>
    </div>
  );
}
