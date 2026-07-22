import { useGameStore } from "../stores/gameStore";

export function GamePage() {
  const { publicState, hand } = useGameStore();

  if (!publicState) {
    return <div>Loading game...</div>;
  }

  return (
    <div>
      <h1>Game</h1>
      <p>Phase: {publicState.phase}</p>
      <p>Cards in hand: {hand.length}</p>
      <p>Players alive: {publicState.players.filter((p) => p.isAlive).length}</p>
    </div>
  );
}
