import { useEffect, useRef, useState } from "react";
import type { RouletteResult } from "shared";
import styles from "./RouletteWheel.module.css";

const CX = 150;
const CY = 150;
const R = 130;

function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number
) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function segmentPath(
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(CX, CY, R, endAngle);
  const end = polarToCartesian(CX, CY, R, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${CX} ${CY} L ${start.x} ${start.y} A ${R} ${R} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

function midPos(angleDeg: number, radius: number) {
  return polarToCartesian(CX, CY, radius, angleDeg);
}

interface RouletteWheelProps {
  playerName: string;
  result: RouletteResult;
  chamberIndex: number;
  onDone: () => void;
}

export function RouletteWheel({
  playerName,
  result,
  chamberIndex,
  onDone,
}: RouletteWheelProps) {
  const [phase, setPhase] = useState<"spinning" | "result">("spinning");
  const [rotation, setRotation] = useState(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const randomOffset = useRef((Math.random() - 0.5) * 40);

  useEffect(() => {
    const target = 1800 + 300 - chamberIndex * 120 + randomOffset.current;
    const spinFrame = requestAnimationFrame(() => setRotation(target));

    const resultTimer = setTimeout(() => setPhase("result"), 5100);
    const doneTimer = setTimeout(() => onDoneRef.current(), 6500);

    return () => {
      cancelAnimationFrame(spinFrame);
      clearTimeout(resultTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  const isSafe = result === "SAFE";

  const s0 = midPos(-30, 85);
  const s1 = midPos(90, 85);
  const s2 = midPos(210, 85);

  return (
    <div className={styles.overlay}>
      <div className={styles.content}>
        <h2 className={styles.playerName}>{playerName}</h2>
        <div className={styles.wheelWrapper}>
          <div className={styles.pointer} />
          <svg
            viewBox="0 0 300 300"
            className={styles.wheel}
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            <path d={segmentPath(-90, 30)} fill="#1a1a2e" stroke="#333" strokeWidth="2" />
            <path d={segmentPath(30, 150)} fill="#2d6a4f" stroke="#333" strokeWidth="2" />
            <path d={segmentPath(150, 270)} fill="#2d6a4f" stroke="#333" strokeWidth="2" />

            <text
              x={s0.x} y={s0.y}
              textAnchor="middle" dominantBaseline="central"
              fontSize="36"
            >
              💀
            </text>

            <text
              x={s1.x} y={s1.y}
              textAnchor="middle" dominantBaseline="central"
              transform={`rotate(90, ${s1.x}, ${s1.y})`}
              fill="#a7f3d0" fontSize="16" fontWeight="700"
            >
              SAFE
            </text>
            <text
              x={s2.x} y={s2.y}
              textAnchor="middle" dominantBaseline="central"
              transform={`rotate(-90, ${s2.x}, ${s2.y})`}
              fill="#a7f3d0" fontSize="16" fontWeight="700"
            >
              SAFE
            </text>

            <circle cx={CX} cy={CY} r={18} fill="#222" stroke="#555" strokeWidth="2" />
            <circle cx={CX} cy={CY} r={6} fill="#888" />
          </svg>
        </div>
        {phase === "result" && (
          <p className={`${styles.outcome} ${isSafe ? styles.safe : styles.dead}`}>
            {isSafe ? "Phew! Safe!" : "Bang! Eliminated!"}
          </p>
        )}
      </div>
    </div>
  );
}
