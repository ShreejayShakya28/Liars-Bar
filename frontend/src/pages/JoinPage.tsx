import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { socket } from "../services/socketClient";
import { useConnectionStore } from "../stores/connectionStore";
import { useGameStore } from "../stores/gameStore";
import styles from "./HomePage.module.css";

export function JoinPage() {
  const { roomId = "" } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { playerName, setPlayerName } = useConnectionStore();
  const { setMyPlayerId, setRoomId } = useGameStore();
  const [name, setName] = useState(playerName);

  function handleJoin() {
    if (!name.trim() || !roomId) return;
    setPlayerName(name.trim());
    if (!socket.connected) socket.connect();
    socket.emit("room:join", { roomId: roomId.toUpperCase(), playerName: name.trim() });
    socket.once("room:joined", ({ roomId, playerId }) => {
      setRoomId(roomId);
      setMyPlayerId(playerId);
      navigate(`/room/${roomId}`);
    });
    socket.once("room:error", ({ message }) => {
      alert(message);
    });
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Join Room</h1>
        <p className={styles.subtitle}>Room: {roomId}</p>
        <input
          className={styles.input}
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
        />
        <button
          className={styles.btnPrimary}
          onClick={handleJoin}
          disabled={!name.trim()}
        >
          Join Game
        </button>
      </div>
    </div>
  );
}
