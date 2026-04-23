import { FlatCompat } from "@eslint/eslintrc";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({
  baseDirectory: currentDir
});

const config = [
  {
    ignores: ["node_modules/**", ".next/**", "out/**", "coverage/**", "dist/**"]
  },
  ...compat.extends("next/core-web-vitals")
];

export default config;
