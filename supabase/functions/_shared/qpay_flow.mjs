import {
  bankUrlsFromInvoice,
  buildCallbackUrl,
  interpretPaymentCheck,
  invoicePayload,
  newSenderInvoiceNo,
  parseCheckBody,
  parseCreateBody,
  publicAccess,
  publicInvoice,
  qrImageSrc,
  randomHex,
  redactPaymentPayload,
  resolveCallbackBase,
} from "./qpay_core.mjs";
import { checkInvoice, createInvoice, getAccessToken, getPayment, QpayError } from "./qpay_api.mjs";

const REUSE_MS = 20 * 60 * 1000;

function flowError(code, http) {
  const error = new Error(code);
  error.code = code;
  error.http = http || 400;
  return error;
}

function clientInvoice(row) {
  return publicInvoice({
    sandbox: row.sandbox,
    sender_invoice_no: row.sender_invoice_no,
    check_token: row.check_token,
    plan: row.plan,
    amount_mnt: row.amount_mnt,
    qr_image: row.qr_image,
    qr_text: row.qr_text,
    urls: row.urls,
  });
}

export async function createPaymentInvoice({ fetchImpl, db, config, tokenCache, supabaseUrl, body, nowMs }) {
  const parsed = parseCreateBody(body || {});
  if (parsed.error) throw flowError(parsed.error, 400);
  const now = nowMs == null ? Date.now() : nowMs;
  const reusable = await db.findReusable({
    deviceId: parsed.deviceId,
    plan: parsed.plan.id,
    accessCode: parsed.accessCode,
    since: new Date(now - REUSE_MS).toISOString(),
  });
  if (reusable && reusable.invoice_id && reusable.qr_text) return clientInvoice(reusable);
  const recent = await db.countRecent(parsed.deviceId, new Date(now - 60 * 60 * 1000).toISOString());
  if (recent >= 8) throw flowError("rate_limited", 429);

  const sender = newSenderInvoiceNo(now);
  const checkToken = randomHex(24);
  const callback = buildCallbackUrl(resolveCallbackBase(config, supabaseUrl), sender);
  await db.insertPending({
    sender_invoice_no: sender,
    check_token: checkToken,
    plan: parsed.plan.id,
    amount_mnt: parsed.plan.amount,
    duration_days: parsed.plan.days,
    sandbox: !!config.sandbox,
    device_id: parsed.deviceId,
    device_label: parsed.deviceLabel,
    access_code: parsed.accessCode || null,
  });

  let invoice;
  try {
    const token = await getAccessToken(fetchImpl, config, tokenCache, now);
    invoice = await createInvoice(
      fetchImpl,
      config,
      token,
      invoicePayload(config, sender, parsed.plan, callback),
    );
  } catch (error) {
    await db.markFailed(sender, error && error.code ? error.code : "qpay_rejected");
    throw error instanceof QpayError ? error : flowError("qpay_rejected", 502);
  }

  const invoiceId = invoice && typeof invoice.invoice_id === "string" ? invoice.invoice_id.trim() : "";
  const qrText = invoice && typeof invoice.qr_text === "string" ? invoice.qr_text : "";
  if (!invoiceId || invoiceId.length > 80 || !qrText) {
    await db.markFailed(sender, "bad_invoice");
    throw flowError("qpay_rejected", 502);
  }
  const urls = bankUrlsFromInvoice(invoice);
  const saved = await db.attachInvoice(sender, {
    invoice_id: invoiceId,
    qr_text: qrText.slice(0, 2000),
    qr_image: qrImageSrc(invoice.qr_image || "") || null,
    urls,
  });
  if (!saved) throw flowError("db_error", 500);
  return clientInvoice(saved);
}

async function loadForConfirm({ fetchImpl, db, config, tokenCache, sender, paymentId, nowMs }) {
  if (sender) {
    const row = await db.findBySender(sender);
    if (row) return row;
  }
  if (!paymentId) return null;
  const token = await getAccessToken(fetchImpl, config, tokenCache, nowMs);
  const payment = await getPayment(fetchImpl, config, token, paymentId);
  const objectId = payment && typeof payment.object_id === "string" ? payment.object_id.trim() : "";
  const objectType = payment && typeof payment.object_type === "string" ? payment.object_type.toUpperCase() : "";
  if (!objectId || (objectType && objectType !== "INVOICE")) return null;
  return db.findByInvoice(objectId);
}

export async function confirmPayment({ fetchImpl, db, config, tokenCache, sender, paymentId, nowMs }) {
  const now = nowMs == null ? Date.now() : nowMs;
  const row = await loadForConfirm({ fetchImpl, db, config, tokenCache, sender, paymentId, nowMs: now });
  if (!row) throw flowError("not_found", 404);
  if (row.credited_at) {
    const credited = await db.credit({
      sender_invoice_no: row.sender_invoice_no,
      qpay_payment_id: "",
      paid_amount: row.amount_mnt,
      payment_status: "PAID",
      raw: {},
    });
    if (!credited || credited.ok === false) {
      throw flowError((credited && credited.error) || "credit_failed", 409);
    }
    return publicAccess(credited);
  }
  if (!row.invoice_id) return { ok: true, status: "pending" };

  const token = await getAccessToken(fetchImpl, config, tokenCache, now);
  const check = await checkInvoice(fetchImpl, config, token, row.invoice_id);
  const verdict = interpretPaymentCheck(check, row.amount_mnt);
  if (!verdict.paid) {
    await db.markChecked(row.id, verdict.payment_status || "");
    return { ok: true, status: "pending" };
  }
  const credited = await db.credit({
    sender_invoice_no: row.sender_invoice_no,
    qpay_payment_id: verdict.payment.payment_id,
    paid_amount: verdict.payment.payment_amount,
    payment_status: "PAID",
    raw: redactPaymentPayload(check),
  });
  if (!credited || credited.ok === false) {
    throw flowError((credited && credited.error) || "credit_failed", credited && credited.error === "forbidden" ? 403 : 409);
  }
  if (credited.status !== "paid") return { ok: true, status: "pending", error: credited.error || null };
  return publicAccess(credited);
}

export async function checkPaymentInvoice({ fetchImpl, db, config, tokenCache, body, nowMs }) {
  const parsed = parseCheckBody(body || {});
  if (parsed.error) throw flowError(parsed.error, 400);
  const row = await db.findForClient(parsed.sender, parsed.token);
  if (!row) throw flowError("not_found", 404);
  return confirmPayment({
    fetchImpl,
    db,
    config,
    tokenCache,
    sender: row.sender_invoice_no,
    paymentId: "",
    nowMs,
  });
}

export function callbackQuery(url, body) {
  const sender = url.searchParams.get("s") || (body && (body.s || body.sender_invoice_no)) || "";
  const paymentId = url.searchParams.get("qpay_payment_id")
    || url.searchParams.get("payment_id")
    || (body && (body.qpay_payment_id || body.payment_id))
    || "";
  return {
    sender: String(sender || "").trim(),
    paymentId: String(paymentId || "").trim().slice(0, 80),
  };
}

export async function receiveCallback({ fetchImpl, db, config, tokenCache, url, body, nowMs }) {
  const query = callbackQuery(url, body);
  if (query.sender) await db.touchCallback(query.sender);
  if (!query.sender && !query.paymentId) return { accepted: true };
  await confirmPayment({
    fetchImpl,
    db,
    config,
    tokenCache,
    sender: query.sender,
    paymentId: query.paymentId,
    nowMs,
  });
  return { accepted: true };
}
