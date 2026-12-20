import { spawn } from "node:child_process";
import net from "node:net";

function waitForPort(port, retries = 30) {
  return new Promise((resolve, reject) => {
    const attempt = (left) => {
      const socket = net.connect(port, "127.0.0.1");
      socket.once("connect", () => {
        socket.end();
        resolve();
      });
      socket.once("error", () => {
        socket.destroy();
        if (left <= 0) {
          reject(new Error(`Mock API on port ${port} did not start in time`));
        } else {
          setTimeout(() => attempt(left - 1), 150);
        }
      });
    };
    attempt(retries);
  });
}

const api = spawn("node", ["mock-api/server.mjs"], { stdio: "inherit" });

await waitForPort(4000);

const next = spawn("npx", ["next", "dev"], { stdio: "inherit" });

function shutdown() {
  api.kill();
  next.kill();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
api.on("exit", (code) => {
  if (code && code !== 0) process.exit(code);
});
next.on("exit", (code) => {
  api.kill();
  process.exit(code ?? 0);
});
