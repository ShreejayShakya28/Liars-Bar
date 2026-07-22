import styles from "./GameLog.module.css";

interface LogEntry {
  id: string;
  text: string;
}

interface GameLogProps {
  entries: LogEntry[];
}

export function GameLog({ entries }: GameLogProps) {
  return (
    <div className={styles.log}>
      <span className={styles.title}>Game Log</span>
      <div className={styles.entries}>
        {entries.length === 0 && (
          <span className={styles.empty}>No events yet</span>
        )}
        {entries.map((e) => (
          <div key={e.id} className={styles.entry}>
            {e.text}
          </div>
        ))}
      </div>
    </div>
  );
}
