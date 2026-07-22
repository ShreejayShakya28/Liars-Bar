import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { socket } from "../services/socketClient";
import { useGameStore } from "../stores/gameStore";
import styles from "./LobbyPage.module.css";

export function LobbyPage() {
  const { roomId = "" } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { publicState, myPlayerId } = useGameStore();

  useEffect(() => {
    if (!roomId) return;

    socket.emit("game:requestState", { roomId });

    const handleState = () => {
      socket.emit("game:requestState", { roomId });
    };
    socket.on("player:joined", handleState);
    socket.on("player:left", handleState);

    return () => {
      socket.off("player:joined", handleState);
      socket.off("player:left", handleState);
    };
  }, [roomId]);

  useEffect(() => {
    if (publicState && publicState.phase !== "LOBBY") {
      navigate(`/game/${roomId}`);
    }
  }, [publicState, roomId]);

  if (!publicState) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <p className={styles.loading}>Loading...</p>
        </div>
      </div>
    );
  }

  const players = publicState.players;
  const myPlayer = players.find((p) => p.id === myPlayerId);
  const isHost = myPlayer?.isHost ?? false;

  function handleStartGame() {
    socket.emit("game:start", { roomId });
  }

  function handleLeave() {
    socket.emit("room:leave", { roomId });
    navigate("/");
  }

  function copyRoomCode() {
    navigator.clipboard.writeText(roomId ?? "");
  }

  const canStart = isHost && players.length >= 3 && players.length <= 4;

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Lobby</h1>

        <div className={styles.roomCode} onClick={copyRoomCode}>
          <span className={styles.codeLabel}>Room Code</span>
          <span className={styles.code}>{roomId}</span>
          <span className={styles.copyHint}>click to copy</span>
        </div>

        <div className={styles.playerList}>
          <h2 className={styles.listTitle}>
            Players ({players.length}/4)
          </h2>
          {players.map((p, i) => (
            <div key={p.id} className={styles.playerRow}>
              <span className={styles.seatBadge}>P{i + 1}</span>
              <span className={styles.playerName}>
                {p.name}
                {p.isHost && <span className={styles.hostBadge}>HOST</span>}
              </span>
            </div>
          ))}
        </div>

        <div className={styles.actions}>
          {isHost ? (
            <button
              className={styles.btnStart}
              onClick={handleStartGame}
              disabled={!canStart}
            >
              {players.length < 3
                ? `Waiting for players (${players.length}/3)`
                : "Start Game"}
            </button>
          ) : (
            <p className={styles.waiting}>
              Waiting for host to start the game...
            </p>
          )}
          <button className={styles.btnLeave} onClick={handleLeave}>
            Leave Room
          </button>
        </div>
      </div>
    </div>
  );
}
