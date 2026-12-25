import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Falha o teste que não executa nenhuma asserção.
    expect: { requireAssertions: true },
    include: ["tests/**/*.test.ts"],
    // Os arquivos compartilham o mesmo banco.
    fileParallelism: false,
    globalSetup: "./tests/global-setup.ts",
  },
});
