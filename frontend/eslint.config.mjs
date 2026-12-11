import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // `npx shadcn add` writes `import { cn } from "cn"`. That merger doesn't know our
  // text-* type scale and drops classes like text-label-lg, so use the configured one.
  {
    files: ["**/*.{ts,tsx}"],
    ignores: ["utils/cn.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [{ name: "cn", message: 'Import { cn } from "@/utils/cn" instead.' }],
          patterns: [{ group: ["cn/*"], message: 'Import { cn } from "@/utils/cn" instead.' }],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
