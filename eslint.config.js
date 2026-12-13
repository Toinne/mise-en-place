// @ts-check
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";

export default tseslint.config(
  { ignores: ["node_modules/", "playwright-report/", "test-results/", ".verify/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ["public/**/*.js"],
    languageOptions: { globals: { ...globals.browser } },
  },
  // Exercise 3: add your own rules below this line.
  {
    // Rounding in billing happens in one place only. Set to "warn" while bug 01
    // (split bill) is open; change to "error" once it is fixed.
    files: ["src/billing/**/*.ts"],
    ignores: ["src/billing/money.ts"],
    rules: {
      "no-restricted-properties": [
        "warn",
        {
          object: "Math",
          property: "round",
          message:
            "Do not round in billing code. Use roundCents() from billing/money.ts, and check that split amounts still add up to the total.",
        },
      ],
    },
  },
);
