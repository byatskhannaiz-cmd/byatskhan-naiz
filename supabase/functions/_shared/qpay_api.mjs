import { basicAuthHeader, tokenValidUntil } from "./qpay_core.mjs";

export class QpayError extends Error {
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status || 502;
  }
}

async function readJson(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function fail(response, body) {
  const code = body && (body.error || body.code || body.name);
  const error = new QpayError("qpay_rejected", response.status || 502);
  error.qpayCode = typeof code === "string" ? code.slice(0, 80) : "";
  throw error;
}

export async function qpayRequest(fetchImpl, url, options) {
  let response;
  try {
    response = await fetchImpl(url, options);
  } catch {
    throw new QpayError("qpay_unreachable", 502);
  }
  const body = await readJson(response);
  if (!response.ok) fail(response, body);
  return body;
}

function storeToken(cache, body, now) {
  const access = body && typeof body.access_token === "string" ? body.access_token : "";
  if (!access) throw new QpayError("qpay_rejected", 502);
  cache.accessToken = access;
  cache.accessUntil = tokenValidUntil(body.expires_in, now);
  if (typeof body.refresh_token === "string" && body.refresh_token) {
    cache.refreshToken = body.refresh_token;
    cache.refreshUntil = tokenValidUntil(body.refresh_expires_in, now);
  }
}

export async function getAccessToken(fetchImpl, config, cache, nowMs) {
  const now = nowMs == null ? Date.now() : nowMs;
  if (cache.accessToken && cache.accessUntil - 60 * 1000 > now) return cache.accessToken;
  if (cache.refreshToken && cache.refreshUntil - 60 * 1000 > now) {
    try {
      const refreshed = await qpayRequest(fetchImpl, config.baseUrl + "/auth/refresh", {
        method: "POST",
        headers: { Authorization: "Bearer " + cache.refreshToken },
      });
      storeToken(cache, refreshed, now);
      return cache.accessToken;
    } catch {
      cache.refreshToken = "";
      cache.refreshUntil = 0;
    }
  }
  const created = await qpayRequest(fetchImpl, config.baseUrl + "/auth/token", {
    method: "POST",
    headers: {
      Authorization: basicAuthHeader(config.username, config.password),
      Accept: "application/json",
    },
  });
  storeToken(cache, created, now);
  return cache.accessToken;
}

export function createInvoice(fetchImpl, config, token, payload) {
  return qpayRequest(fetchImpl, config.baseUrl + "/invoice", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function checkInvoice(fetchImpl, config, token, invoiceId) {
  return qpayRequest(fetchImpl, config.baseUrl + "/payment/check", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      object_type: "INVOICE",
      object_id: invoiceId,
      offset: { page_number: 1, page_limit: 100 },
    }),
  });
}

export function getPayment(fetchImpl, config, token, paymentId) {
  return qpayRequest(fetchImpl, config.baseUrl + "/payment/" + encodeURIComponent(paymentId), {
    method: "GET",
    headers: {
      Authorization: "Bearer " + token,
      Accept: "application/json",
    },
  });
}
