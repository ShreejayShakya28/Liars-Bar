import { useEffect, useRef, useState } from "react";
import type { RouletteResult } from "shared";
import styles from "./GifOverlay.module.css";

interface GifOverlayProps {
  playerName: string;
  result: RouletteResult;
  onDone: () => void;
}

export function GifOverlay({ playerName, result, onDone }: GifOverlayProps) {
  const [visible, setVisible] = useState(true);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onDoneRef.current();
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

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
