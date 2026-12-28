import js from "@eslint/js";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";
import globals from "globals";
import superuiPlugin from "./packages/eslint-plugin/src/index.ts";

export default tseslint.config(
  {
    ignores: ["**/dist/", "**/build/", "**/node_modules/", "**/*.d.ts", "**/storybook-static/", "**/.docusaurus/"],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  eslintConfigPrettier,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      // Everything error or off — no warnings.
      "@typescript-eslint/no-unused-vars": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "no-console": "error",
    },
  },
  // Super UI Design System — CSS rules (processed as JS by the superui/css processor)
  {
    files: ["packages/components/src/**/*.css"],
    plugins: { superui: superuiPlugin },
    processor: "superui/css",
    rules: {
      // Disable TS/JS rules that conflict with the CSS processor wrapper
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-require-imports": "off",
      "no-unused-vars": "off",
      // Super UI CSS rules
      "superui/no-hardcoded-values": "error",
      "superui/no-unknown-token": "error",
      "superui/no-physical-properties": "error",
    },
  },
  // Super UI Design System — TSX rules
  {
    files: ["packages/components/src/**/*.tsx"],
    plugins: { superui: superuiPlugin },
    rules: {
      "superui/no-inline-style": "error",
      "superui/no-direct-component-import": "error",
    },
  },
  // Docs site: its build turns [...x] into code that only works when x is an array
  {
    files: ["apps/docs/src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...[
          "Literal",
          "TemplateLiteral",
          "NewExpression",
          "CallExpression[callee.property.name=/^(querySelectorAll|matchAll|getClientRects)$/]",
          "CallExpression[callee.property.name=/^(keys|values|entries)$/][callee.object.name!='Object']",
        ].map((item) => ({
          selector: `ArrayExpression > SpreadElement > ${item}`,
          message: "This breaks in the built site. Use Array.from().",
        })),
      ],
    },
  },
  // Super UI Design System — manifest required
  {
    files: ["packages/components/src/*/index.ts"],
    plugins: { superui: superuiPlugin },
    rules: {
      "superui/manifest-required": "error",
    },
  },
);
