import { createClient } from "npm:@supabase/supabase-js@2.86.0";
import { readQpayConfig } from "./qpay_core.mjs";
import { QpayError } from "./qpay_api.mjs";
import { checkPaymentInvoice, createPaymentInvoice, receiveCallback } from "./qpay_flow.mjs";
import { createDb } from "./qpay_db.mjs";

const DEFAULT_ORIGINS = ["https://byatskhannaiz-cmd.github.io"];
const tokenCache = { accessToken: "", accessUntil: 0, refreshToken: "", refreshUntil: 0, loaded: false, load: null, save: null };

function allowedOrigins() {
  const extra = String(Deno.env.get("QPAY_ALLOWED_ORIGINS") || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return new Set(DEFAULT_ORIGINS.concat(extra));
}

function corsHeaders(req) {
  const origin = req.headers.get("Origin") || "";
  const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  const headers = {
    Vary: "Origin",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  };
  if (origin && (local || allowedOrigins().has(origin))) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function json(req, status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(req), "Content-Type": "application/json; charset=utf-8" },
  });
}

function successText(status) {
  return new Response("SUCCESS", {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

function serviceKey() {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (legacy) return legacy;
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS") || "";
  if (!raw) return "";
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === "string") return parsed;
    if (parsed && typeof parsed === "object") {
      return parsed.default || parsed.service_role || "";
    }
  } catch {
    return "";
  }
  return "";
}

function acceptedClientKeys() {
  const keys = new Set();
  const anon = Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (anon) keys.add(anon);
  const raw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "";
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed === "string") keys.add(parsed);
      else if (parsed && typeof parsed === "object") {
        for (const value of Object.values(parsed)) {
          if (typeof value === "string") keys.add(value);
        }
      }
    } catch {
      /* ignore malformed publishable key list */
    }
  }
  return keys;
}

export function clientAuthorized(req) {
  const keys = acceptedClientKeys();
  if (!keys.size) return false;
  const apiKey = req.headers.get("apikey") || "";
  const header = req.headers.get("Authorization") || "";
  const bearer = /^bearer\s+/i.test(header) ? header.replace(/^bearer\s+/i, "").trim() : "";
  return keys.has(apiKey) || keys.has(bearer);
}

function qpayEnv() {
  return {
    QPAY_BASE_URL: Deno.env.get("QPAY_BASE_URL") || "",
    QPAY_CLIENT_ID: Deno.env.get("QPAY_CLIENT_ID") || "",
    QPAY_CLIENT_SECRET: Deno.env.get("QPAY_CLIENT_SECRET") || "",
    QPAY_USERNAME: Deno.env.get("QPAY_USERNAME") || "",
    QPAY_PASSWORD: Deno.env.get("QPAY_PASSWORD") || "",
    QPAY_INVOICE_CODE: Deno.env.get("QPAY_INVOICE_CODE") || "",
    QPAY_CALLBACK_URL: Deno.env.get("QPAY_CALLBACK_URL") || "",
    QPAY_INVOICE_RECEIVER_CODE: Deno.env.get("QPAY_INVOICE_RECEIVER_CODE") || "",
    QPAY_BRANCH_CODE: Deno.env.get("QPAY_BRANCH_CODE") || "",
    QPAY_SANDBOX: Deno.env.get("QPAY_SANDBOX") || "",
  };
}

// Merchant credentials: Edge Function secrets first; otherwise the encrypted
// copy in Supabase Vault, readable only through the service-role RPC
// qpay_server_config. The QPay token is cached in the database so cold starts
// reuse it until it expires.
let storedConfig = null;
let storedConfigAt = 0;

async function context() {
  const url = Deno.env.get("SUPABASE_URL") || "";
  const key = serviceKey();
  if (!url || !key) {
    const error = new Error("missing_config");
    error.code = "missing_config";
    error.http = 503;
    throw error;
  }
  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const env = qpayEnv();
  const envComplete = !!(env.QPAY_BASE_URL && (env.QPAY_CLIENT_ID || env.QPAY_USERNAME) && (env.QPAY_CLIENT_SECRET || env.QPAY_PASSWORD) && env.QPAY_INVOICE_CODE);
  let stored = null;
  if (!storedConfig || Date.now() - storedConfigAt > 5 * 60 * 1000 || !tokenCache.loaded) {
    const res = await supabase.rpc("qpay_server_config");
    if (!res.error && res.data && res.data.ok) {
      storedConfig = res.data;
      storedConfigAt = Date.now();
    }
  }
  stored = storedConfig;
  const merged = { ...env };
  if (!envComplete && stored && stored.config) {
    for (const k of ["QPAY_CLIENT_ID", "QPAY_CLIENT_SECRET", "QPAY_INVOICE_CODE", "QPAY_BASE_URL"]) {
      if (!merged[k] && typeof stored.config[k] === "string") merged[k] = stored.config[k];
    }
  }
  if (!tokenCache.load) {
    tokenCache.load = async () => (storedConfig && storedConfig.token) || null;
    tokenCache.save = async (t) => {
      await supabase.rpc("qpay_server_save_token", {
        p_access_token: t.access_token,
        p_access_until: t.access_until,
        p_refresh_token: t.refresh_token,
        p_refresh_until: t.refresh_until,
      });
    };
  }
  return {
    fetchImpl: fetch,
    db: createDb(supabase),
    config: readQpayConfig(merged),
    tokenCache,
    supabaseUrl: url,
  };
}

async function readBody(req) {
  const text = await req.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    const error = new Error("bad_request");
    error.code = "bad_request";
    error.http = 400;
    throw error;
  }
}

function fail(req, error) {
  const code = error && error.code ? error.code : "error";
  if (code !== "bad_plan" && code !== "bad_device" && code !== "bad_request" && code !== "not_found" && code !== "rate_limited") {
    console.error("qpay", code, error && error.qpayCode ? error.qpayCode : "");
  }
  const status = error && error.http
    ? error.http
    : error instanceof QpayError
      ? 502
      : code === "missing_config"
        ? 503
        : 400;
  return json(req, status, { ok: false, error: code === "qpay_unreachable" ? "qpay_rejected" : code });
}

export async function serveInvoice(req) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(req) });
  if (req.method !== "POST") return json(req, 405, { ok: false, error: "method" });
  if (!clientAuthorized(req)) return json(req, 401, { ok: false, error: "unauthorized" });
  try {
    const body = await createPaymentInvoice({ ...(await context()), body: await readBody(req) });
    return json(req, 200, body);
  } catch (error) {
    return fail(req, error);
  }
}

export async function serveCheck(req) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(req) });
  if (req.method !== "POST") return json(req, 405, { ok: false, error: "method" });
  if (!clientAuthorized(req)) return json(req, 401, { ok: false, error: "unauthorized" });
  try {
    const body = await checkPaymentInvoice({ ...(await context()), body: await readBody(req) });
    return json(req, 200, body);
  } catch (error) {
    return fail(req, error);
  }
}

export async function serveCallback(req) {
  if (req.method !== "GET" && req.method !== "POST") return successText(200);
  let body = null;
  if (req.method === "POST") {
    try {
      body = await req.json();
    } catch {
      body = null;
    }
  }
  try {
    await receiveCallback({
      ...(await context()),
      url: new URL(req.url),
      body,
    });
    return successText(200);
  } catch (error) {
    const code = error && error.code ? error.code : "error";
    console.error("qpay callback", code, error && error.qpayCode ? error.qpayCode : "");
    if (code === "not_found" || code === "bad_request") return successText(200);
    return successText(500);
  }
}
