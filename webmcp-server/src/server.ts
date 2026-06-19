import { startHttpServer } from "./http-server.js";
import { closeDatabase } from "./db.js";

async function main() {
  // Iniciar servidor HTTP (para webmcp_inspector y clientes REST)
  startHttpServer();
  console.error("[lista-tareas-webmcp] HTTP server started on port 3001");

  process.on("SIGINT", async () => {
    await closeDatabase();
    process.exit(0);
  });
}

main().catch(console.error);
