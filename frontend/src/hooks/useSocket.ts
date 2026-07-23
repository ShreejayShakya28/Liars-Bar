import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { socket } from "../services/socketClient";
import { useGameStore } from "../stores/gameStore";
import { useConnectionStore } from "../stores/connectionStore";
import { playSound } from "../services/sound";

export function useSocket() {
  const navigate = useNavigate();
  const {
    setPublicState,
    setHand,
    setLastRouletteResult,
    setLastReveal,
    addLog,
    setPlayAgainStatus,
  } = useGameStore();
  const { setConnected } = useConnectionStore();

  useEffect(() => {
    socket.connect();
    setConnected(true);

    const st = () => useGameStore.getState();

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
      addLog("New round started!");
      navigate(`/game/${state.roomId}`);
    });

    socket.on("game:privateHand", ({ hand }) => {
      setHand(hand);
    });

    socket.on("game:cardsPlayed", ({ playerId, count, declaredRank }) => {
      const ps = st().publicState;
      const name =
        ps?.players.find((p) => p.id === playerId)?.name ?? "Unknown";
      addLog(`${name} played ${count} card${count > 1 ? "s" : ""}`);

      const countMap: Record<number, string> = { 1: "one", 2: "two", 3: "three" };
      playSound(`${countMap[count]}_${declaredRank.toLowerCase()}`);
    });

    socket.on("game:liarRevealed", ({ callerId, targetId, cards, wasTruthful }) => {
      const ps = st().publicState;
      const callerName =
        ps?.players.find((p) => p.id === callerId)?.name ?? "Unknown";
      const targetName =
        ps?.players.find((p) => p.id === targetId)?.name ?? "Unknown";
      const cardStr = cards.map((c) => c.rank).join(", ");
      if (wasTruthful) {
        addLog(`${callerName} called liar on ${targetName} — ${targetName} was truthful! (${cardStr})`);
      } else {
        addLog(`${callerName} called liar on ${targetName} — ${targetName} was caught lying! (${cardStr})`);
      }
      setLastReveal({ callerId, callerName, targetId, targetName, cards, wasTruthful });
      playSound("liar");
      playSound(wasTruthful ? "wrong_guess" : "right_guess");
    });

    socket.on("game:rouletteResult", (result) => {
      setLastRouletteResult(result);
      if (result.isEliminated && result.playerId === st().myPlayerId) {
        setHand([]);
      }
      if (result.result === "SAFE") {
        addLog(`${result.playerName} survived roulette!`);
      } else {
        addLog(`${result.playerName} was shot!`);
      }
    });

    socket.on("game:gameOver", ({ winnerName }) => {
      addLog(`${winnerName} wins the game!`);
    });

    socket.on("game:playAgainStatus", ({ votedPlayerIds, allVoted }) => {
      setPlayAgainStatus(votedPlayerIds, allVoted);
    });

    socket.on("game:playAgainStarted", (state) => {
      setPlayAgainStatus([], false);
      setHand([]);
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("room:error");
      socket.off("game:state");
      socket.off("game:roundStarted");
      socket.off("game:privateHand");
      socket.off("game:cardsPlayed");
      socket.off("game:liarRevealed");
      socket.off("game:rouletteResult");
      socket.off("game:gameOver");
      socket.off("game:playAgainStatus");
      socket.off("game:playAgainStarted");
    };
  }, []);
}
