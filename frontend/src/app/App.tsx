import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useSocket } from "../hooks/useSocket";
import { HomePage } from "../pages/HomePage";
import { JoinPage } from "../pages/JoinPage";
import { LobbyPage } from "../pages/LobbyPage";
import { GamePage } from "../pages/GamePage";

function AppInner() {
  useSocket();

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/join/:roomId" element={<JoinPage />} />
      <Route path="/room/:roomId" element={<LobbyPage />} />
      <Route path="/game/:roomId" element={<GamePage />} />
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  );
}
