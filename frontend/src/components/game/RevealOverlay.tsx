import { useEffect, useRef, useState } from "react";
import type { Card } from "shared";
import { CardView } from "./CardView";
import styles from "./RevealOverlay.module.css";

interface RevealOverlayProps {
  callerName: string;
  targetName: string;
  cards: Card[];
  wasTruthful: boolean;
  onDone: () => void;
}

export function RevealOverlay({
  callerName,
  targetName,
  cards,
  wasTruthful,
  onDone,
}: RevealOverlayProps) {
  const [visible, setVisible] = useState(true);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onDoneRef.current();
    }, 4500);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const isCorrect = !wasTruthful;

  return (
    <div className={`${styles.overlay} ${isCorrect ? styles.correct : styles.wrong}`}>
      <div className={styles.content}>
        <h2 className={styles.title}>
          {callerName} called liar on {targetName}!
        </h2>

        <div className={styles.cards}>
          {cards.map((card) => (
            <CardView key={card.id} card={card} />
          ))}
        </div>

        <div className={`${styles.badge} ${isCorrect ? styles.badgeCorrect : styles.badgeWrong}`}>
          {isCorrect ? "CORRECT!" : "WRONG!"}
        </div>

        <p className={styles.subtitle}>
          {isCorrect
            ? `${targetName} was caught lying!`
            : `${targetName} was truthful!`}
        </p>
      </div>
    </div>
  );
}
