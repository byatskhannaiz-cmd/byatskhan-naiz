/** Pure QPay V2 helpers. Amounts match the paywall in app.js. */

export const PLANS = {
  "1m": { id: "1m", amount: 9900, days: 30, label: "1 сар" },
  "3m": { id: "3m", amount: 27000, days: 90, label: "3 сар" },
  "1y": { id: "1y", amount: 69000, days: 365, label: "1 жил" },
};

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const BLOCKED_SCHEMES = new Set([
  "javascript",
  "data",
  "file",
  "vbscript",
  "blob",
  "about",
  "chrome",
  "filesystem",
]);

const SENSITIVE_KEYS = new Set([
  "account_number",
  "card_number",
  "cvv",
  "pan",
]);

export function planById(id) {
  return Object.prototype.hasOwnProperty.call(PLANS, id) ? PLANS[id] : null;
}

export function normalizeBaseUrl(url) {
  return String(url || "").trim().replace(/\/+$/, "");
}

export function isSandboxBaseUrl(url) {
  return /sandbox/i.test(normalizeBaseUrl(url));
}

export function readQpayConfig(env) {
  const source = env || {};
  let baseUrl = normalizeBaseUrl(source.QPAY_BASE_URL || "");
  // Accept both https://merchant.qpay.mn and https://merchant.qpay.mn/v2.
  if (baseUrl && !/\/v2$/i.test(baseUrl)) baseUrl += "/v2";
  const username = String(source.QPAY_CLIENT_ID || source.QPAY_USERNAME || "");
  const password = String(source.QPAY_CLIENT_SECRET || source.QPAY_PASSWORD || "");
  const invoiceCode = String(source.QPAY_INVOICE_CODE || "").trim();
  const missing = [];
  if (!baseUrl) missing.push("QPAY_BASE_URL");
  if (!username) missing.push("QPAY_CLIENT_ID");
  if (!password) missing.push("QPAY_CLIENT_SECRET");
  if (!invoiceCode) missing.push("QPAY_INVOICE_CODE");
  if (missing.length) {
    const error = new Error("missing_config");
    error.code = "missing_config";
    error.missing = missing;
    throw error;
  }
  const flag = String(source.QPAY_SANDBOX || "").toLowerCase();
  const sandbox = flag === "1" || flag === "true" || flag === "yes" || isSandboxBaseUrl(baseUrl);
  return {
    baseUrl,
    username,
    password,
    invoiceCode,
    callbackUrl: String(source.QPAY_CALLBACK_URL || "").trim(),
    receiverCode: String(source.QPAY_INVOICE_RECEIVER_CODE || "terminal").trim() || "terminal",
    branchCode: String(source.QPAY_BRANCH_CODE || "").trim(),
    sandbox,
  };
}

/** QPay documents expires_in as a timestamp. OAuth-style durations are accepted too. */
export function tokenValidUntil(expiresIn, nowMs) {
  const now = nowMs == null ? Date.now() : nowMs;
  const n = Number(expiresIn);
  if (!Number.isFinite(n) || n <= 0) return now + 60 * 1000;
  if (n > 1e12) return n;
  if (n > 1e9) return n * 1000;
  return now + n * 1000;
}

export function randomFromAlphabet(len, bytes) {
  const n = Math.max(1, len | 0);
  const source = bytes || crypto.getRandomValues(new Uint8Array(n));
  let out = "";
  for (let i = 0; i < n; i++) out += CODE_CHARS[source[i] % CODE_CHARS.length];
  return out;
}

export function randomHex(byteLength) {
  const bytes = crypto.getRandomValues(new Uint8Array(byteLength));
  let out = "";
  for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, "0");
  return out;
}

export function newSenderInvoiceNo(nowMs, suffix) {
  const stamp = (nowMs == null ? Date.now() : nowMs).toString(36).toUpperCase();
  const tail = suffix == null ? randomFromAlphabet(8) : String(suffix).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const no = ("BN" + stamp + tail).slice(0, 45);
  if (!/^[A-Z0-9]{6,45}$/.test(no)) {
    const error = new Error("bad_sender");
    error.code = "bad_sender";
    throw error;
  }
  return no;
}

export function basicAuthHeader(username, password) {
  const bytes = new TextEncoder().encode(String(username) + ":" + String(password));
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return "Basic " + btoa(binary);
}

export function buildCallbackUrl(base, sender) {
  const url = new URL(String(base || "").trim());
  url.searchParams.set("s", sender);
  const href = url.toString();
  if (href.length > 255) {
    const error = new Error("callback_too_long");
    error.code = "callback_too_long";
    throw error;
  }
  return href;
}

export function resolveCallbackBase(config, supabaseUrl) {
  if (config.callbackUrl) return config.callbackUrl;
  const root = String(supabaseUrl || "").trim().replace(/\/+$/, "");
  if (!root) {
    const error = new Error("missing_config");
    error.code = "missing_config";
    throw error;
  }
  return root + "/functions/v1/qpay-callback";
}

function clip(value, max) {
  return String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, max);
}

export function isSafePayLink(link) {
  if (typeof link !== "string") return false;
  const value = link.trim();
  if (!value || value.length > 2000 || /[\s"'<>]/.test(value)) return false;
  let scheme = "";
  try {
    scheme = new URL(value).protocol.replace(/:$/, "").toLowerCase();
  } catch {
    const match = /^([a-z][a-z0-9+.-]*):/i.exec(value);
    if (!match) return false;
    scheme = match[1].toLowerCase();
  }
  if (scheme === "https") return true;
  if (scheme === "http" || BLOCKED_SCHEMES.has(scheme)) return false;
  return /^[a-z][a-z0-9+.-]{1,40}$/.test(scheme);
}

export function sanitizeBankUrls(list) {
  const source = Array.isArray(list) ? list : [];
  const out = [];
  for (const item of source) {
    if (!item || typeof item !== "object") continue;
    const link = typeof item.link === "string" ? item.link.trim() : "";
    if (!isSafePayLink(link)) continue;
    const logo = typeof item.logo === "string" && /^https:\/\//i.test(item.logo) ? item.logo : "";
    out.push({
      name: clip(item.name, 80),
      description: clip(item.description, 80),
      logo,
      link,
    });
  }
  return out;
}

export function bankUrlsFromInvoice(invoice) {
  if (!invoice || typeof invoice !== "object") return [];
  const list = invoice.urls || invoice.qPay_deeplink || invoice.qpay_deeplink || [];
  const urls = sanitizeBankUrls(list);
  const shortUrl = typeof invoice.qPay_shortUrl === "string" ? invoice.qPay_shortUrl.trim() : "";
  if (/^https:\/\/([a-z0-9-]+\.)*qpay\.mn\//i.test(shortUrl) && !urls.some((item) => item.link === shortUrl)) {
    urls.unshift({
      name: "QPay",
      description: "QPay",
      logo: "",
      link: shortUrl,
    });
  }
  return urls;
}

export function qrImageSrc(qr) {
  if (typeof qr !== "string" || !qr) return "";
  if (/^data:image\/(png|jpeg|webp|gif);base64,/i.test(qr)) return qr;
  const compact = qr.replace(/\s+/g, "");
  if (compact.length > 40 && compact.length <= 400000 && /^[A-Za-z0-9+/=]+$/.test(compact)) {
    return "data:image/png;base64," + compact;
  }
  return "";
}

function amountOf(value) {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim()) return Number(value);
  return NaN;
}

/**
 * A payment grants access only when QPay reports a PAID row covering the
 * invoice amount. PARTIAL, FAILED, REFUNDED, and an empty check do not.
 */
export function interpretPaymentCheck(body, expectedAmount) {
  const expected = Number(expectedAmount);
  const rows = body && Array.isArray(body.rows) ? body.rows : [];
  let paid = null;
  let sawPaid = false;
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    if (String(row.payment_status || "").toUpperCase() !== "PAID") continue;
    sawPaid = true;
    const amount = amountOf(row.payment_amount);
    if (!Number.isFinite(amount) || amount + 0.001 < expected) continue;
    paid = {
      payment_id: row.payment_id == null ? "" : String(row.payment_id).slice(0, 80),
      payment_status: "PAID",
      payment_amount: amount,
    };
    break;
  }
  const top = body && body.paid_amount != null ? amountOf(body.paid_amount) : null;
  if (paid && top != null && Number.isFinite(top) && top + 0.001 < expected) {
    return { paid: false, reason: "underpaid", payment: null, payment_status: "PAID" };
  }
  if (!paid) {
    return {
      paid: false,
      reason: sawPaid ? "underpaid" : "unpaid",
      payment: null,
      payment_status: rows[0] && rows[0].payment_status ? String(rows[0].payment_status).toUpperCase() : "",
    };
  }
  return { paid: true, reason: "paid", payment: paid, payment_status: "PAID" };
}

export function redactPaymentPayload(value, depth) {
  const level = depth || 0;
  if (level > 6 || value == null) return value == null ? null : value;
  if (Array.isArray(value)) return value.slice(0, 20).map((item) => redactPaymentPayload(item, level + 1));
  if (typeof value !== "object") return value;
  const out = {};
  const keys = Object.keys(value).slice(0, 40);
  for (const key of keys) {
    if (SENSITIVE_KEYS.has(key)) continue;
    out[key] = redactPaymentPayload(value[key], level + 1);
  }
  return out;
}

export function parseCreateBody(body) {
  const planId = body && typeof body.plan === "string" ? body.plan : "";
  const plan = planById(planId);
  const deviceId = body && typeof body.device_id === "string" ? body.device_id.trim() : "";
  const deviceLabel = body && typeof body.device_label === "string" ? body.device_label.trim().slice(0, 120) : "";
  let accessCode = body && typeof body.access_code === "string" ? body.access_code.trim().toUpperCase() : "";
  if (!/^BN-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(accessCode)) accessCode = "";
  if (!plan) return { error: "bad_plan" };
  if (deviceId.length < 8 || deviceId.length > 100) return { error: "bad_device" };
  return { plan, deviceId, deviceLabel, accessCode };
}

export function parseCheckBody(body) {
  const sender = body && typeof body.sender_invoice_no === "string" ? body.sender_invoice_no.trim() : "";
  const token = body && typeof body.check_token === "string" ? body.check_token.trim().toLowerCase() : "";
  if (!/^[A-Za-z0-9]{6,45}$/.test(sender) || !/^[a-f0-9]{32,128}$/.test(token)) {
    return { error: "bad_request" };
  }
  return { sender, token };
}

export function invoicePayload(config, sender, plan, callbackUrl) {
  const payload = {
    invoice_code: config.invoiceCode,
    sender_invoice_no: sender,
    invoice_receiver_code: config.receiverCode,
    invoice_description: "Бяцхан найз — " + plan.label,
    amount: plan.amount,
    callback_url: callbackUrl,
  };
  if (config.branchCode) payload.sender_branch_code = config.branchCode;
  return payload;
}

export function publicInvoice(row, config) {
  return {
    ok: true,
    sandbox: !!(row.sandbox || (config && config.sandbox)),
    sender_invoice_no: row.sender_invoice_no,
    check_token: row.check_token,
    plan: row.plan,
    amount: row.amount_mnt,
    currency: "MNT",
    qr_image: qrImageSrc(row.qr_image || ""),
    qr_text: typeof row.qr_text === "string" ? row.qr_text : "",
    urls: Array.isArray(row.urls) ? row.urls : [],
  };
}

export function publicAccess(result) {
  return {
    ok: true,
    status: "paid",
    already_credited: !!result.already_credited,
    extended: !!result.extended,
    code: result.code,
    plan: result.plan,
    expires_at: result.expires_at,
    device_registered: !!result.device_registered,
  };
}
