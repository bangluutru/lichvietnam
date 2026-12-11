import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "lichvietnam",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-04-01",
    workersDev: true,
    previewUrls: false,
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: true,
    },
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true },
    },
    env: {
      ASSETS: bindings.assets(),
    },
  },
});
