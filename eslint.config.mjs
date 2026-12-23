import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // The iPhone app: a built copy of these screens, and Capacitor's own files.
    "ios-app/**",
    // The built web app and what its server is run with.
    "web-app/www/**",
    "web-app/node_modules/**",
    "web-app/.wrangler/**",
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Evaluation harnesses with vendored bundles, not app code.
    "scripts/bg-eval/**",
    // Browser walk-throughs, run by hand against a built copy.
    "scripts/browser-checks/**",
  ]),
]);

export default eslintConfig;
