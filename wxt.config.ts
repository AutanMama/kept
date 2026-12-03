import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  vite: () => ({ plugins: [tailwindcss()] }),
  manifest: {
    name: "Kept",
    description: "Keep your CV up to date on every job site.",
    // activeTab + scripting: on its own, Kept only touches a page when you click it there.
    // "Update all" needs access to each job site, and Kept asks for it one site at a
    // time, only for sites you add. It never gets blanket access.
    permissions: ["storage", "unlimitedStorage", "activeTab", "scripting"],
    optional_host_permissions: ["*://*/*"],
    action: { default_title: "Kept" },
  },
  hooks: {
    // Test builds only: lets the end-to-end tests run Kept on local test pages.
    "build:manifestGenerated": (wxt, manifest) => {
      if (wxt.config.mode === "e2e") manifest.host_permissions = ["*://localhost/*", "*://*.localhost/*"];
    },
  },
});
