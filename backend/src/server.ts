import express from "express";
import { createServer as createHttpServer } from "node:http";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createSocketServer } from "./socket/socketServer.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createServer() {
  const app = express();
  const httpServer = createHttpServer(app);

  app.use(cors());

  const io = createSocketServer(httpServer);

  const frontendDist = path.resolve(__dirname, "../../frontend/dist");
  app.use(express.static(frontendDist));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(frontendDist, "index.html"));
  });

  return httpServer;
}
