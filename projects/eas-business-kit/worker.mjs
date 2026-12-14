import { handlePreviewAccess } from "./auth-gate.mjs";

const PUBLIC_PATHS = new Set([
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/service-worker.js",
  "/src/styles.css",
  "/src/app.js",
  "/assets/eas-icon.svg"
]);

export default {
  async fetch(request, env) {
    const accessResponse = await handlePreviewAccess(request, {
      password: env.EAS_PREVIEW_PASSWORD,
      sessionSecret: env.EAS_PREVIEW_SESSION_SECRET
    });
    if (accessResponse) return accessResponse;

    const pathname = new URL(request.url).pathname;
    if (!PUBLIC_PATHS.has(pathname)) {
      return new Response("Not Found", {
        status: 404,
        headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
