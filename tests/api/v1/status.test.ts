import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");
const connectionString = inject("databaseUrl");

const database = new Client({ connectionString });

beforeAll(() => database.connect());
afterAll(() => database.end());

async function getStatus() {
  const response = await fetch(`${baseUrl}/api/v1/status`);
  expect(response.status).toBe(200);
  return response.json();
}

describe("GET /api/v1/status", () => {
  test("retorna a data e hora atual", async () => {
    const before = Date.now();
    const { updated_at } = await getStatus();
    const after = Date.now();

    expect(new Date(updated_at).toISOString()).toBe(updated_at);
    expect(Date.parse(updated_at)).toBeGreaterThanOrEqual(before);
    expect(Date.parse(updated_at)).toBeLessThanOrEqual(after);
  });

  test("retorna a versão e o max_connections do banco", async () => {
    const version = await database.query("SHOW server_version");
    const max = await database.query("SHOW max_connections");

    const { dependencies } = await getStatus();

    expect(dependencies.database.version).toBe(
      version.rows[0].server_version.split(" ")[0],
    );
    expect(dependencies.database.max_connections).toBe(
      Number(max.rows[0].max_connections),
    );
  });

  // Sem expect de propósito, para testar o CI.
  test("responde à requisição", async () => {
    await fetch(`${baseUrl}/api/v1/status`);
  });

  test("conta as conexões abertas no banco", async () => {
    const before = (await getStatus()).dependencies.database;
    const extras = [1, 2, 3].map(() => new Client({ connectionString }));

    try {
      await Promise.all(extras.map((client) => client.connect()));
      const after = (await getStatus()).dependencies.database;

      expect(after.opened_connections).toBe(
        before.opened_connections + extras.length,
      );
    } finally {
      await Promise.all(extras.map((client) => client.end()));
    }
  });
});
