const SESSION_COOKIE = "eas_preview_session";
const SESSION_SECONDS = 12 * 60 * 60;
const encoder = new TextEncoder();

function bytesToBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function digest(value) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

function constantTimeEqual(left, right) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) difference |= left[index] ^ right[index];
  return difference === 0;
}

async function passwordMatches(candidate, expected) {
  if (typeof candidate !== "string" || candidate.length > 256 || typeof expected !== "string" || !expected || expected.length > 256) return false;
  return constantTimeEqual(await digest(candidate), await digest(expected));
}

async function signExpiry(expiry, secret) {
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(String(expiry)));
  return bytesToBase64Url(new Uint8Array(signature));
}

export async function createSessionToken(secret, now = Date.now()) {
  const expiry = Math.floor(now / 1000) + SESSION_SECONDS;
  return `${expiry}.${await signExpiry(expiry, secret)}`;
}

export async function verifySessionToken(token, secret, now = Date.now()) {
  if (typeof token !== "string" || token.length > 256 || typeof secret !== "string" || !secret) return false;
  const [expiryText, signatureText, extra] = token.split(".");
  if (!expiryText || !signatureText || extra !== undefined || !/^\d+$/.test(expiryText)) return false;
  const expiry = Number(expiryText);
  if (!Number.isSafeInteger(expiry) || expiry <= Math.floor(now / 1000)) return false;
  try {
    const key = await crypto.subtle.importKey(
      "raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]
    );
    return await crypto.subtle.verify("HMAC", key, base64UrlToBytes(signatureText), encoder.encode(expiryText));
  } catch {
    return false;
  }
}

function getCookie(request, name) {
  const prefix = `${name}=`;
  const item = (request.headers.get("cookie") || "").split(";")
    .map((part) => part.trim()).find((part) => part.startsWith(prefix));
  return item ? item.slice(prefix.length) : "";
}

function loginPage(language, message = "") {
  const english = language === "en";
  const title = english ? "EAS Business Kit · Preview access" : "EAS Business Kit · Acceso de prueba";
  const heading = english ? "Private preview" : "Vista previa privada";
  const description = english
    ? "Enter the temporary access password to test EAS Business Kit."
    : "Introduce la contraseña temporal para probar EAS Business Kit.";
  const label = english ? "Access password" : "Contraseña de acceso";
  const button = english ? "Continue" : "Entrar";
  const error = message ? `<p class="error" role="alert">${message}</p>` : "";
  return `<!doctype html>
<html lang="${english ? "en" : "es"}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#111111">
<title>${title}</title>
<style>
:root{color-scheme:dark;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#101010;color:#f4f1e9}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 50% -20%,#302818 0,#101010 48rem)}
main{width:min(100%,420px);padding:clamp(24px,6vw,40px);border:1px solid #39362f;border-radius:18px;background:#191919;box-shadow:0 22px 65px #0005}
.brand{color:#c8a85a;font-weight:850;letter-spacing:.16em;font-size:1.1rem}h1{margin:28px 0 10px;font-size:1.8rem;line-height:1.15}p{color:#aaa69c;line-height:1.6}label{display:block;margin:24px 0 8px;font-weight:650;font-size:.9rem}
input{width:100%;min-height:50px;border:1px solid #514a3c;border-radius:9px;background:#101010;color:#fff;padding:0 14px;font:inherit}
input:focus-visible,button:focus-visible{outline:3px solid #ddc078;outline-offset:3px}
button{width:100%;min-height:50px;margin-top:18px;border:0;border-radius:9px;background:#c8a85a;color:#17140e;font:inherit;font-weight:750;cursor:pointer}
.error{color:#ff9a9a;margin:12px 0 0}.hint{font-size:.78rem;margin-top:22px}
</style>
</head>
<body><main>
<div class="brand">EAS · BUSINESS KIT</div>
<h1>${heading}</h1><p>${description}</p>
<form method="post" action="/__auth/login">
<label for="password">${label}</label>
<input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
${error}
<button type="submit">${button}</button>
</form>
<p class="hint">EAS · Excellence · Automation · Solutions</p>
</main></body></html>`;
}

function htmlResponse(body, status = 200, headers = {}) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
      ...headers
    }
  });
}

function languageFrom(request) {
  return (request.headers.get("accept-language") || "").toLowerCase().startsWith("en") ? "en" : "es";
}

export async function handlePreviewAccess(request, { password, sessionSecret, now = Date.now() } = {}) {
  if (typeof password !== "string" || !password || typeof sessionSecret !== "string" || sessionSecret.length < 32) return htmlResponse("Preview access is not configured.", 503);

  const url = new URL(request.url);
  const language = languageFrom(request);

  if (url.pathname === "/__auth/logout") {
    return htmlResponse(loginPage(language), 200, {
      "Set-Cookie": `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`
    });
  }

  if (url.pathname === "/__auth/login" && request.method === "POST") {
    let candidate = "";
    try {
      const form = await request.formData();
      candidate = form.get("password") || "";
    } catch {
      return htmlResponse(loginPage(language), 400);
    }

    if (!(await passwordMatches(candidate, password))) {
      const message = language === "en" ? "The password is incorrect. Try again." : "La contraseña no es correcta. Inténtalo otra vez.";
      return htmlResponse(loginPage(language, message), 401);
    }

    const token = await createSessionToken(sessionSecret, now);
    return new Response(null, {
      status: 303,
      headers: {
        "Location": "/",
        "Cache-Control": "no-store",
        "Set-Cookie": `${SESSION_COOKIE}=${token}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; Secure; SameSite=Strict`
      }
    });
  }

  const token = getCookie(request, SESSION_COOKIE);
  if (await verifySessionToken(token, sessionSecret, now)) return null;
  return htmlResponse(loginPage(language), 401);
}
