import { defineConfig } from "@playwright/test";
const external = process.env.DEMO_URL;
export default defineConfig({
  testDir: "tests",
  use: {
    baseURL: external || "http://127.0.0.1:4173/",
    channel: process.env.CHROME_CHANNEL,
  },
  webServer: external
    ? undefined
    : {
        command:
          "npm run build && npm run preview -- --host 127.0.0.1 --strictPort",
        url: "http://127.0.0.1:4173",
      },
  projects: [
    { name: "desktop", use: { viewport: { width: 1366, height: 900 } } },
    {
      name: "mobile",
      use: {
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
