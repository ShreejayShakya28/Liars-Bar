import { createServer } from "./server.js";

const PORT = Number(process.env.PORT) || 3001;

const server = createServer();

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
