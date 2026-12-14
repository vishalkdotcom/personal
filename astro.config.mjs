import { defineConfig } from "astro/config";
export default defineConfig({
  site: "https://vishalk.com",
  trailingSlash: "never",
  build: { format: "file" },
});
