import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { createServer, type AddressInfo } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    baseUrl: string;
    databaseUrl: string;
  }
}

const NEXT_BIN = "node_modules/next/dist/bin/next";

// O Vitest define NODE_ENV=test, mas o build e o servidor são de produção.
function runNext(args: string[]) {
  return spawn(process.execPath, [NEXT_BIN, ...args], {
    stdio: "inherit",
    env: { ...process.env, NODE_ENV: "production" },
  });
}

async function getFreePort() {
  const server = createServer().listen(0);
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;
  server.close();
  await once(server, "close");
  return port;
}

function hasExited(child: ChildProcess) {
  return child.exitCode !== null || child.signalCode !== null;
}

async function waitForServer(url: string, server: ChildProcess) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (hasExited(server)) {
      throw new Error("O servidor encerrou antes de ficar pronto.");
    }
    try {
      await fetch(url, { signal: AbortSignal.timeout(5_000) });
      return;
    } catch {
      await sleep(200);
    }
  }
  throw new Error(`O servidor não respondeu em ${url} após 30s.`);
}

async function stopServer(server: ChildProcess) {
  if (hasExited(server)) return;
  const exited = once(server, "exit");
  server.kill("SIGTERM");
  const forceKill = setTimeout(() => server.kill("SIGKILL"), 5_000);
  await exited;
  clearTimeout(forceKill);
}

export default async function setup(project: TestProject) {
  // next build/start não leem o .env.development. Variáveis já definidas no
  // ambiente têm prioridade sobre o arquivo.
  process.loadEnvFile(".env.development");
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL não está definida.");

  const [code] = await once(runNext(["build"]), "exit");
  if (code !== 0) throw new Error("O build falhou.");

  const port = await getFreePort();
  const baseUrl = `http://localhost:${port}`;
  const server = runNext(["start", "--port", String(port)]);

  try {
    await waitForServer(baseUrl, server);
  } catch (error) {
    await stopServer(server);
    throw error;
  }

  project.provide("baseUrl", baseUrl);
  project.provide("databaseUrl", databaseUrl);

  return () => stopServer(server);
}
