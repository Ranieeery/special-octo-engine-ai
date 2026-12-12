import { query } from "../../../../infra/database";

// A resposta muda a cada requisição, então não pode ser gerada no build.
export const dynamic = "force-dynamic";

type DatabaseStatus = {
  version: string;
  max_connections: number;
  opened_connections: number;
};

export async function GET() {
  const { rows } = await query<DatabaseStatus>(`
    SELECT
      split_part(current_setting('server_version'), ' ', 1) AS version,
      current_setting('max_connections')::int AS max_connections,
      (
        SELECT count(*)::int
        FROM pg_stat_activity
        WHERE datname = current_database()
      ) AS opened_connections
  `);

  return Response.json({
    updated_at: new Date().toISOString(),
    // Versão errada de propósito, para testar o CI.
    dependencies: { database: { ...rows[0], version: "18.0" } },
  });
}
