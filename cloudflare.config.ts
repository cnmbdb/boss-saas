import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "boss-saas-preview",
    compatibilityDate: "2026-11-27",
    assets: {
      notFoundHandling: "single-page-application",
    },
  },
});
