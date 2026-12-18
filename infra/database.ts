import { Pool, type PoolConfig, type QueryResultRow } from "pg";

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

// Bancos remotos (como o Neon) exigem SSL; o Postgres local não o oferece.
function requiresSsl(host: string) {
  return !LOCAL_HOSTS.includes(host);
}

// DATABASE_URL tem prioridade sobre as credenciais separadas (POSTGRES_*).
function getConfig(): PoolConfig {
  const url = process.env.DATABASE_URL;

  if (url) {
    // Um `sslmode` na própria URL tem prioridade sobre `ssl`.
    const host = URL.canParse(url) ? new URL(url).hostname : "";
    return { connectionString: url, ssl: requiresSsl(host) };
  }

  const host = process.env.POSTGRES_HOST || "localhost";

  return {
    host,
    port: Number(process.env.POSTGRES_PORT) || 5432,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
    ssl: requiresSsl(host),
  };
}

// Sem configuração o pg só falha na primeira consulta, o que mantém o build
// independente do banco.
const pool = new Pool(getConfig());

// Uma conexão ociosa derrubada pelo banco não deve encerrar o servidor.
pool.on("error", (error) => {
  console.error("Conexão ociosa com o banco falhou:", error);
});

export async function query<Row extends QueryResultRow>(text: string) {
  return pool.query<Row>(text);
}
