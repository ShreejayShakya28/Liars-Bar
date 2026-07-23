import { useEffect, useRef, useState } from "react";
import type { Card } from "shared";
import { CardView } from "./CardView";
import { playSound, AUDIO_DURATIONS } from "../../services/sound";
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
  const [phase, setPhase] = useState<"liar" | "revealing" | "revealed" | "done">("liar");
  const [revealedIndices, setRevealedIndices] = useState<Set<number>>(new Set());
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    playSound("liar");
    const timer = setTimeout(() => setPhase("revealing"), AUDIO_DURATIONS.liar * 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (phase !== "revealing") return;
    cards.forEach((_, i) => {
      setTimeout(() => {
        setRevealedIndices((prev) => new Set([...prev, i]));
      }, i * 400);
    });
    const total = (cards.length - 1) * 400 + 600;
    const timer = setTimeout(() => setPhase("revealed"), total);
    return () => clearTimeout(timer);
  }, [phase, cards]);

  useEffect(() => {
    if (phase !== "revealed") return;
    const guessName = wasTruthful ? "wrong_guess" : "right_guess";
    playSound(guessName);
    const timer = setTimeout(
      () => setPhase("done"),
      AUDIO_DURATIONS[guessName] * 1000 + 500,
    );
    return () => clearTimeout(timer);
  }, [phase, wasTruthful]);

  useEffect(() => {
    if (phase !== "done") return;
    const timer = setTimeout(() => onDoneRef.current(), 300);
    return () => clearTimeout(timer);
  }, [phase]);

  if (phase === "done") return null;

  const isCorrect = !wasTruthful;

  return (
    <div className={`${styles.overlay} ${isCorrect ? styles.correct : styles.wrong}`}>
      <div className={styles.content}>
        <h2 className={styles.title}>
          {callerName} called liar on {targetName}!
        </h2>

        <div className={styles.cards}>
          {cards.map((card, i) => (
            <div
              key={card.id}
              className={`${styles.cardWrap} ${revealedIndices.has(i) ? styles.cardRevealed : styles.cardHidden}`}
            >
              <CardView card={card} hidden={!revealedIndices.has(i)} />
            </div>
          ))}
        </div>

        {phase === "revealed" && (
          <>
            <div
              className={`${styles.badge} ${isCorrect ? styles.badgeCorrect : styles.badgeWrong}`}
            >
              {isCorrect ? "CORRECT!" : "WRONG!"}
            </div>
            <p className={styles.subtitle}>
              {isCorrect
                ? `${targetName} was caught lying!`
                : `${targetName} was truthful!`}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
