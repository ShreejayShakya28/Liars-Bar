import { useState, useCallback, useRef } from "react";
import type { Card, PublicPlayer, PublicGameState } from "shared";
import { socket } from "../../services/socketClient";
import { useGameStore } from "../../stores/gameStore";
import { CardView } from "./CardView";
import { PlayerSeat } from "./PlayerSeat";
import { CenterPile } from "./CenterPile";
import { TableRankBadge } from "./TableRankBadge";
import { ActionPanel } from "./ActionPanel";
import { TurnIndicator } from "./TurnIndicator";
import { GameLog } from "./GameLog";
import { GifOverlay } from "./GifOverlay";
import styles from "./GameBoard.module.css";

type SeatPosition = "top" | "left" | "right" | "bottom";

interface LogEntry {
  id: string;
  text: string;
}

export function GameBoard() {
  const {
    publicState,
    hand,
    myPlayerId,
    selectedCardIds,
    toggleCardSelection,
    clearSelection,
    lastRouletteResult,
    setLastRouletteResult,
  } = useGameStore();

  const [log, setLog] = useState<LogEntry[]>([]);

  const addLog = useCallback((text: string) => {
    setLog((prev) => [
      ...prev,
      { id: crypto.randomUUID(), text },
    ]);
  }, []);

  const handleRouletteDone = useCallback(() => {
    setLastRouletteResult(null);
  }, []);

  if (!publicState) return null;

  const state = publicState;
  const players = state.players;
  const me = players.find((p) => p.id === myPlayerId);
  const mySeatIndex = me?.seatIndex ?? 0;

  const alivePlayers = players.filter((p) => p.isAlive);
  const isMyTurn = state.currentTurnPlayerId === myPlayerId;
  const canChallenge = state.challengePlayerId === myPlayerId;
  const canSelectCards =
    (state.phase === "WAITING_FOR_PLAY" && isMyTurn) ||
    (state.phase === "WAITING_FOR_CHALLENGE" && canChallenge);

  const currentPlayerName = state.currentTurnPlayerId
    ? players.find((p) => p.id === state.currentTurnPlayerId)?.name
    : undefined;

  function getPosition(p: PublicPlayer): SeatPosition {
    const alive = players.filter((pl) => pl.isAlive);
    const count = alive.length;
    const isMe = p.id === myPlayerId;

    if (isMe) return "bottom";

    const aliveOthers = alive.filter((pl) => pl.id !== myPlayerId);
    const index = aliveOthers.indexOf(p);

    if (count === 2) return "top";
    if (count === 3) {
      return index === 0 ? "top" : "left";
    }
    return index === 0 ? "right" : index === 1 ? "top" : "left";
  }

  function handlePlayCards() {
    if (selectedCardIds.length < 1 || selectedCardIds.length > 3) return;
    socket.emit("game:playCards", {
      roomId: state.roomId,
      cardIds: selectedCardIds,
    });
    clearSelection();
  }

  function handleCallLiar() {
    socket.emit("game:callLiar", { roomId: state.roomId });
  }

  const lastMove = state.lastMove;
  const lastMovePlayer = lastMove
    ? players.find((p) => p.id === lastMove.playerId)
    : undefined;

  return (
    <div className={styles.board}>
      {lastRouletteResult && (
        <GifOverlay
          playerName={lastRouletteResult.playerName}
          result={lastRouletteResult.result}
          onDone={handleRouletteDone}
        />
      )}

      <TurnIndicator
        playerName={currentPlayerName}
        isMyTurn={isMyTurn}
        phase={state.phase}
      />

      {players.map((p) => (
        <PlayerSeat
          key={p.id}
          player={p}
          position={getPosition(p)}
          isCurrentTurn={p.id === state.currentTurnPlayerId}
          isLocal={p.id === myPlayerId}
          cardCount={p.cardCount}
        />
      ))}

      <div className={styles.table}>
        <TableRankBadge rank={state.tableRank} />
        <CenterPile
          cardCount={state.discardCount}
          lastPlayerName={lastMovePlayer?.name}
        />
      </div>

      <ActionPanel
        phase={state.phase}
        isMyTurn={isMyTurn}
        canChallenge={canChallenge}
        selectedCount={selectedCardIds.length}
        onPlayCards={handlePlayCards}
        onCallLiar={handleCallLiar}
      />

      <div className={styles.hand}>
        <div className={styles.handLabel}>
          Your hand ({hand.length} card{hand.length !== 1 ? "s" : ""})
        </div>
        <div className={styles.handCards}>
          {hand.map((card) => (
            <CardView
              key={card.id}
              card={card}
              selected={selectedCardIds.includes(card.id)}
              disabled={!canSelectCards}
              onClick={() => toggleCardSelection(card.id)}
            />
          ))}
        </div>
      </div>

      <GameLog entries={log} />

      <button
        className={styles.fullscreenBtn}
        onClick={() => document.documentElement.requestFullscreen()}
        type="button"
      >
        ⛶
      </button>
    </div>
  );
}
