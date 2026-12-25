import { expect, test, vi } from "vitest";

const naoUsada = 1;
const variavelSobrando = 2;

test("usa mock", () => {
  const mock = vi.fn();
  mock();
  if (naoUsada === 2) {
    expect(mock).toHaveBeenCalled();
  }
});
