import { defineConfig, type Plugin } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";

/**
 * Tailwind v3 PostCSS rejects `@layer base` inside standalone package CSS files
 * that don't declare `@tailwind base`. Renaming the native CSS cascade layer in
 * `@liqui-design/glass` preserves its exact specificity/defaults cleanly.
 */
function liquiGlassTailwindV3Compat(): Plugin {
  return {
    name: "liqui-glass-tailwind-v3-compat",
    enforce: "pre",
    transform(code, id) {
      if (id.includes("@liqui-design/glass") && id.endsWith(".css")) {
        return {
          code: code.replace(/@layer\s+base\b/g, "@layer liqui-base"),
          map: null,
        };
      }
      return null;
    },
  };
}

export default defineConfig({
  plugins: [
    liquiGlassTailwindV3Compat(),
    vinext(),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
