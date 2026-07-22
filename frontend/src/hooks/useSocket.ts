import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { socket } from "../services/socketClient";
import { useGameStore } from "../stores/gameStore";
import { useConnectionStore } from "../stores/connectionStore";

export function useSocket() {
  const navigate = useNavigate();
  const { setPublicState, setHand, setLastRouletteResult } = useGameStore();
  const { setConnected } = useConnectionStore();

  useEffect(() => {
    socket.connect();
    setConnected(true);

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("room:error", ({ message }) => {
      alert(message);
    });

    socket.on("game:state", (state) => {
      setPublicState(state);
    });

    socket.on("game:roundStarted", (state) => {
      setPublicState(state);
      navigate(`/game/${state.roomId}`);
    });

    socket.on("game:privateHand", ({ hand }) => {
      console.log("game:privateHand received", hand.length, "cards");
      setHand(hand);
    });

    socket.on("game:rouletteResult", (result) => {
      setLastRouletteResult(result);
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("room:error");
      socket.off("game:state");
      socket.off("game:roundStarted");
      socket.off("game:privateHand");
      socket.off("game:rouletteResult");
    };
  }, []);
}
