import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["client/**", "node_modules/**"] },
  {
    files: ["api/**/*.js", "tests/**/*.js", "*.js"],
    languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: globals.node },
    rules: { ...js.configs.recommended.rules },
  },
];
