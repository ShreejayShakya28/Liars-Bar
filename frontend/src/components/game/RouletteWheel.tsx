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

const SEGMENT_ANGLES = [
  { start: -90, end: 30 },
  { start: 30, end: 150 },
  { start: 150, end: 270 },
] as const;

interface RouletteWheelProps {
  playerName: string;
  result: RouletteResult;
  chamberIndex: number;
  deathSegments: number;
  onDone: () => void;
}

export function RouletteWheel({
  playerName,
  result,
  chamberIndex,
  deathSegments,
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

  const midAngles = [-30, 90, 210];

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
            {SEGMENT_ANGLES.map((seg, i) => {
              const isDeath = i < deathSegments;
              const sm = midPos(midAngles[i], 85);
              return (
                <g key={i}>
                  <path
                    d={segmentPath(seg.start, seg.end)}
                    fill={isDeath ? "#1a1a2e" : "#2d6a4f"}
                    stroke="#333"
                    strokeWidth="2"
                  />
                  {isDeath ? (
                    <text
                      x={sm.x} y={sm.y}
                      textAnchor="middle" dominantBaseline="central"
                      fontSize="36"
                    >
                      💀
                    </text>
                  ) : (
                    <text
                      x={sm.x} y={sm.y}
                      textAnchor="middle" dominantBaseline="central"
                      transform={`rotate(${midAngles[i] + 90}, ${sm.x}, ${sm.y})`}
                      fill="#a7f3d0" fontSize="16" fontWeight="700"
                    >
                      SAFE
                    </text>
                  )}
                </g>
              );
            })}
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
