import { describe, expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

describe("servidor de produção", () => {
  test('a home retorna 200 e mostra "Em Construção"', async () => {
    const response = await fetch(`${baseUrl}/`);

    expect(response.status).toBe(200);
    // Procura no selo da página: o <title> também contém "Em Construção".
    expect(await response.text()).toMatch(
      /<p class="badge">[^<]*Em Construção<\/p>/,
    );
  });

  test("um endpoint inexistente retorna 404", async () => {
    const response = await fetch(`${baseUrl}/api/endpoint-inexistente`);

    expect(response.status).toBe(404);
  });
});
