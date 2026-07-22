import { useEffect, useState } from "react";
import type { RouletteResult } from "shared";
import styles from "./GifOverlay.module.css";

interface GifOverlayProps {
  playerName: string;
  result: RouletteResult;
  onDone: () => void;
}

export function GifOverlay({ playerName, result, onDone }: GifOverlayProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onDone();
    }, 2800);
    return () => clearTimeout(timer);
  }, [onDone]);

  if (!visible) return null;

  const isSafe = result === "SAFE";

  return (
    <div className={styles.overlay}>
      <div className={styles.content}>
        <h2 className={styles.playerName}>{playerName}</h2>
        <img
          src={isSafe ? "/gifs/safe.gif" : "/gifs/shot.gif"}
          alt={isSafe ? "Safe" : "Shot"}
          className={styles.gif}
        />
        <p className={styles.outcome}>
          {isSafe ? "Phew! Safe!" : "Bang! Eliminated!"}
        </p>
      </div>
    </div>
  );
}
