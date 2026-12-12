import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    // Os arquivos compartilham o mesmo banco.
    fileParallelism: false,
    globalSetup: "./tests/global-setup.ts",
  },
});
