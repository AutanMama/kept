import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  vite: () => ({ plugins: [tailwindcss()] }),
  manifest: {
    name: "Kept",
    description: "Keep your CV up to date on every job site.",
    // activeTab + scripting: Kept only touches a page when you click it there.
    // No host permissions, so it can't read any site on its own.
    permissions: ["storage", "unlimitedStorage", "activeTab", "scripting"],
    action: { default_title: "Kept" },
  },
  hooks: {
    // Test builds only: lets the end-to-end tests run Kept on local test pages.
    "build:manifestGenerated": (wxt, manifest) => {
      if (wxt.config.mode === "e2e") manifest.host_permissions = ["http://localhost/*"];
    },
  },
});
