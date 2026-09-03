module.exports = {
  root: true,
  env: { browser: true, es2021: true },
  parser: "@typescript-eslint/parser",
  parserOptions: { ecmaVersion: "latest", sourceType: "module" },
  plugins: ["@typescript-eslint", "import", "react-hooks"],
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:import/recommended",
    "plugin:import/typescript",
  ],
  settings: {
    "import/resolver": {
      typescript: { project: "./tsconfig.json" },
    },
  },
  ignorePatterns: [
    "node_modules",
    "babel.config.js",
    "metro.config.js",
    ".eslintrc.cjs",
    "*.tsbuildinfo",
  ],
  overrides: [
    {
      // Ambient module declarations (ej. SVG) requieren default export.
      files: ["*.d.ts"],
      rules: {
        "import/no-default-export": "off",
        "@typescript-eslint/consistent-type-imports": "off",
      },
    },
  ],
  rules: {
    "import/default": "off",
    "import/no-named-as-default": "off",
    "import/no-named-as-default-member": "off",
    "import/no-unresolved": "off",
    "import/no-default-export": "error",
    "@typescript-eslint/consistent-type-imports": "error",
    "@typescript-eslint/no-explicit-any": "error",
    "react-hooks/rules-of-hooks": "error",
    "react-hooks/exhaustive-deps": "warn",
    "import/order": [
      "error",
      {
        groups: ["builtin", "external", "internal", "parent", "sibling", "index"],
        pathGroups: [{ pattern: "@/**", group: "internal" }],
        pathGroupsExcludedImportTypes: ["builtin"],
        "newlines-between": "always",
      },
    ],
  },
};
