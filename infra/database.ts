import { Pool, type QueryResultRow } from "pg";

// Sem DATABASE_URL o pg só falha na primeira consulta, o que mantém o build
// independente do banco.
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Uma conexão ociosa derrubada pelo banco não deve encerrar o servidor.
pool.on("error", (error) => {
  console.error("Conexão ociosa com o banco falhou:", error);
});

export async function query<Row extends QueryResultRow>(text: string) {
  return pool.query<Row>(text);
}
