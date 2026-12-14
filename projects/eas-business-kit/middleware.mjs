import { next } from "@vercel/functions";
import { handlePreviewAccess } from "./auth-gate.mjs";

export default async function middleware(request) {
  const response = await handlePreviewAccess(request, {
    password: process.env.EAS_PREVIEW_PASSWORD,
    sessionSecret: process.env.EAS_PREVIEW_SESSION_SECRET
  });
  return response || next();
}
