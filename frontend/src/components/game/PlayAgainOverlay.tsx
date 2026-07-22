import { socket } from "../../services/socketClient";
import { useGameStore } from "../../stores/gameStore";
import styles from "./PlayAgainOverlay.module.css";

const seatColors = ["#e94560", "#4da6ff", "#b44dff", "#39ff14"];

export function PlayAgainOverlay() {
  const { publicState, myPlayerId, playAgainVotedIds, playAgainAllVoted } =
    useGameStore();

  if (!publicState || publicState.phase !== "GAME_OVER") return null;

  const roomId = publicState.roomId;
  const winner = publicState.players.find((p) => p.id === publicState.winnerId);
  const players = publicState.players;
  const hasVoted = playAgainVotedIds.includes(myPlayerId ?? "");

  function handlePlayAgain() {
    socket.emit("game:playAgain", { roomId });
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.card}>
        <h1 className={styles.title}>Game Over</h1>
        <p className={styles.winner}>
          <span
            className={styles.winnerBadge}
            style={{
              background:
                seatColors[
                  players.find((p) => p.id === publicState.winnerId)?.seatIndex ?? 0
                ],
            }}
          >
            {winner?.name[0]}
          </span>
          {winner?.name ?? "Unknown"} wins!
        </p>

        <div className={styles.votes}>
          <p className={styles.voteTitle}>Play Again?</p>
          <div className={styles.voteList}>
            {players.map((p) => {
              const voted = playAgainVotedIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  className={`${styles.voteRow} ${voted ? styles.voted : ""}`}
                >
                  <span
                    className={styles.voteAvatar}
                    style={{
                      background:
                        seatColors[p.seatIndex % seatColors.length],
                    }}
                  >
                    {p.name[0]}
                  </span>
                  <span className={styles.voteName}>{p.name}</span>
                  <span className={styles.voteStatus}>
                    {voted ? "✓ Ready" : "..."}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {!hasVoted && (
          <button className={styles.btn} onClick={handlePlayAgain}>
            Accept — Play Again
          </button>
        )}
        {hasVoted && !playAgainAllVoted && (
          <p className={styles.waiting}>Waiting for other players...</p>
        )}
      </div>
    </div>
  );
}
