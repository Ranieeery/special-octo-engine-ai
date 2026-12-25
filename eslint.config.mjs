import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import vitest from "@vitest/eslint-plugin";

const eslintConfig = defineConfig([
  js.configs.recommended,
  ...nextVitals,
  ...nextTs,
  {
    files: ["tests/**/*.test.ts"],
    ...vitest.configs.recommended,
    rules: {
      ...vitest.configs.recommended.rules,
      // AGENTS.md: os testes de rota são E2E, sem mocks.
      "vitest/no-restricted-vi-methods": [
        "error",
        Object.fromEntries(
          ["mock", "doMock", "fn", "spyOn", "stubGlobal", "mockObject"].map(
            (method) => [
              method,
              "Testes E2E não podem usar mocks (AGENTS.md).",
            ],
          ),
        ),
      ],
      "vitest/no-mocks-import": "error",
      "vitest/no-conditional-expect": "error",
      "vitest/expect-expect": "error",
    },
  },
  // Desativa regras do ESLint que conflitam com o Prettier.
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Skills/agent files (not application code):
    ".agents/**",
    ".claude/**",
  ]),
]);

export default eslintConfig;
