import Confetti from "./confetti";

// Página estática regenerada a cada 60s (ISR): TTFB não depende da API externa.
export const revalidate = 60;

const TABNEWS_URL = "https://www.tabnews.com.br";

// Erro proposital de ESLint (no-explicit-any) para testar o CI.
const FETCH_TIMEOUT_MS: any = 5000;

// Erro proposital de Prettier (aspas simples e espaçamento) para testar o CI.
const   PAGE_TITLE = 'TabNews em construção'


async function getTotalConteudos(): Promise<number | null> {
  try {
    const res = await fetch(
      `${TABNEWS_URL}/api/v1/contents?per_page=1&strategy=new`,
      {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      },
    );
    if (!res.ok) return null;
    const total = Number(res.headers.get("x-pagination-total-rows"));
    return Number.isFinite(total) && total > 0 ? total : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const total = await getTotalConteudos();

  return (
    <main className="container" title={PAGE_TITLE}>
      <Confetti />
      <p className="badge">🚧 Em Construção</p>
      <h1>
        Estamos neste exato momento reconstruindo o TabNews, um lugar na
        internet para quem trabalha com tecnologia e precisa consumir conteúdos
        com valor concreto
      </h1>
      <p className="total">
        <strong>{total !== null ? total.toLocaleString("pt-BR") : "—"}</strong>{" "}
        conteúdos publicados no TabNews
      </p>
      <a
        className="link"
        href={TABNEWS_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        Visitar o site oficial →
      </a>
    </main>
  );
}
