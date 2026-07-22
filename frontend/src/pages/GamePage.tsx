import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { socket } from "../services/socketClient";
import { useGameStore } from "../stores/gameStore";
import { GameBoard } from "../components/game/GameBoard";

export function GamePage() {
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
    if (publicState && publicState.phase === "LOBBY") {
      navigate(`/room/${roomId}`);
    }
  }, [publicState, roomId, navigate]);

  if (!publicState) {
    return (
      <div
        style={{
          width: "100vw",
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1a1a2e",
          color: "#8899aa",
        }}
      >
        Loading game...
      </div>
    );
  }

  return <GameBoard />;
}
