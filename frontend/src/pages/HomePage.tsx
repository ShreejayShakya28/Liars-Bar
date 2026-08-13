import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { socket } from "../services/socketClient";
import { useConnectionStore } from "../stores/connectionStore";
import { useGameStore } from "../stores/gameStore";
import styles from "./HomePage.module.css";

export function HomePage() {
  const navigate = useNavigate();
  const { playerName, setPlayerName } = useConnectionStore();
  const { setMyPlayerId, setRoomId } = useGameStore();
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState("");

  function handleCreate() {
    if (!playerName.trim()) return;
    setLoading("create");
    if (!socket.connected) socket.connect();
    socket.emit("room:create", { playerName: playerName.trim() });
    socket.once("room:created", ({ roomId, playerId }) => {
      setRoomId(roomId);
      setMyPlayerId(playerId);
      navigate(`/room/${roomId}`);
    });
    socket.once("room:error", ({ message }) => {
      alert(message);
      setLoading("");
    });
  }

  function handleJoin() {
    const code = joinCode.trim().toUpperCase();
    if (!code || !playerName.trim()) return;
    setLoading("join");
    if (!socket.connected) socket.connect();
    socket.emit("room:join", { roomId: code, playerName: playerName.trim() });
    socket.once("room:joined", ({ roomId, playerId }) => {
      setRoomId(roomId);
      setMyPlayerId(playerId);
      navigate(`/room/${roomId}`);
    });
    socket.once("room:error", ({ message }) => {
      alert(message);
      setLoading("");
    });
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Change's Bar</h1>
        <p className={styles.subtitle}>Bluff. Bet. Survive.</p>

        <input
          className={styles.input}
          placeholder="Your name"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          maxLength={20}
        />

        <button
          className={styles.btnPrimary}
          onClick={handleCreate}
          disabled={!playerName.trim() || loading === "create"}
        >
          {loading === "create" ? "Creating..." : "Create Room"}
        </button>

        <div className={styles.divider}>
          <span>OR</span>
        </div>

        <div className={styles.joinRow}>
          <input
            className={styles.input}
            placeholder="Room code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            maxLength={6}
          />
          <button
            className={styles.btnSecondary}
            onClick={handleJoin}
            disabled={
              !playerName.trim() || !joinCode.trim() || loading === "join"
            }
          >
            {loading === "join" ? "Joining..." : "Join"}
          </button>
        </div>
      </div>
    </div>
  );
}
