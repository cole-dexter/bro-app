import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "bro-app",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-03",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      AUTH_SECRET: bindings.secret(),
      SMTP_HOST: bindings.secret(),
      SMTP_PORT: bindings.secret(),
      SMTP_USER: bindings.secret(),
      SMTP_PASS: bindings.secret(),
      SMTP_FROM: bindings.secret(),
      NEXT_PUBLIC_APP_URL: bindings.secret(),
      ...(process.env.BRO_WEB_PUSH === "1" ? {
        VAPID_PUBLIC_KEY: bindings.secret(),
        VAPID_PRIVATE_JWK: bindings.secret(),
        VAPID_CONTACT: bindings.secret(),
      } : {}),
      DB: bindings.d1({
        id: "9627a4e3-4f9d-4d4c-8b75-ec989140927a",
        name: "bro-app-db",
      }),
      AVATARS: bindings.r2({
        name: "bro-app-avatars",
      }),
    },
  }),
});
