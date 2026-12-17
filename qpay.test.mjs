import assert from "node:assert/strict";
import {
  bankUrlsFromInvoice,
  buildCallbackUrl,
  interpretPaymentCheck,
  invoicePayload,
  isSafePayLink,
  newSenderInvoiceNo,
  parseCheckBody,
  parseCreateBody,
  readQpayConfig,
  redactPaymentPayload,
  tokenValidUntil,
} from "./supabase/functions/_shared/qpay_core.mjs";
import { checkPaymentInvoice, confirmPayment, createPaymentInvoice, receiveCallback } from "./supabase/functions/_shared/qpay_flow.mjs";

const config = readQpayConfig({
  QPAY_BASE_URL: "https://merchant-sandbox.qpay.mn/v2/",
  QPAY_USERNAME: "TEST_MERCHANT",
  QPAY_PASSWORD: "secret",
  QPAY_INVOICE_CODE: "TEST_INVOICE",
});

assert.equal(config.baseUrl, "https://merchant-sandbox.qpay.mn/v2");
assert.equal(config.sandbox, true);
assert.equal(readQpayConfig({
  QPAY_BASE_URL: "https://merchant.qpay.mn/v2",
  QPAY_USERNAME: "u",
  QPAY_PASSWORD: "p",
  QPAY_INVOICE_CODE: "LIVE",
  QPAY_SANDBOX: "true",
}).sandbox, true);
assert.throws(() => readQpayConfig({ QPAY_BASE_URL: "https://merchant.qpay.mn/v2" }), (error) => error.code === "missing_config");

const now = Date.parse("2026-12-17T00:00:00Z");
assert.equal(tokenValidUntil(1646967792, now), 1646967792 * 1000);
assert.equal(tokenValidUntil(1646967792000, now), 1646967792000);
assert.equal(tokenValidUntil(3600, now), now + 3600 * 1000);
assert.match(newSenderInvoiceNo(now, "ab-12"), /^BN[A-Z0-9]+AB12$/);
assert.match(newSenderInvoiceNo(now), /^[A-Z0-9]{6,45}$/);

assert.equal(parseCreateBody({ plan: "nope", device_id: "d-12345678" }).error, "bad_plan");
assert.equal(parseCreateBody({ plan: "1m", device_id: "short" }).error, "bad_device");
const created = parseCreateBody({ plan: "1y", device_id: "d-12345678", access_code: "bn-ab12-cd34", device_label: "iOS" });
assert.equal(created.plan.amount, 69000);
assert.equal(created.plan.days, 365);
assert.equal(created.accessCode, "BN-AB12-CD34");
assert.equal(parseCheckBody({ sender_invoice_no: "BN1", check_token: "abc" }).error, "bad_request");

assert.equal(isSafePayLink("javascript:alert(1)"), false);
assert.equal(isSafePayLink("https://evil.example/phish"), true);
assert.equal(isSafePayLink("khanbank://q?qPay_QRcode=abc"), true);
assert.equal(isSafePayLink("statebankmongolia://q?qPay_QRcode=abc"), true);
assert.equal(isSafePayLink("socialpay-payment://q?qPay_QRcode=abc"), true);
assert.equal(isSafePayLink("http://bank.example/pay"), false);
assert.equal(isSafePayLink("data:text/html,hi"), false);
const urls = bankUrlsFromInvoice({
  urls: [
    { name: "Khan bank", description: "Хаан банк", logo: "https://qpay.mn/q/logo/khanbank.png", link: "khanbank://q?qPay_QRcode=abc" },
    { name: "Bad", description: "Bad", logo: "http://x", link: "javascript:alert(1)" },
  ],
  qPay_shortUrl: "https://sandbox-s.qpay.mn/abc",
});
assert.equal(urls.length, 2);
assert.equal(urls[0].link, "https://sandbox-s.qpay.mn/abc");
assert.equal(urls[1].logo, "https://qpay.mn/q/logo/khanbank.png");

const callback = buildCallbackUrl("https://cialgqnavjtxowxtlvhf.supabase.co/functions/v1/qpay-callback", "BNTEST1234");
assert.ok(callback.includes("s=BNTEST1234"));
assert.ok(callback.length <= 255);
const payload = invoicePayload(config, "BNTEST1234", created.plan, callback);
assert.equal(payload.amount, 69000);
assert.equal(payload.invoice_code, "TEST_INVOICE");
assert.equal(payload.callback_url, callback);
assert.equal("username" in payload, false);

assert.deepEqual(interpretPaymentCheck({ count: 0, rows: [] }, 9900), {
  paid: false,
  reason: "unpaid",
  payment: null,
  payment_status: "",
});
assert.equal(interpretPaymentCheck({
  count: 1,
  paid_amount: 9900,
  rows: [{ payment_id: "493622150113497", payment_status: "PAID", payment_amount: "9900.00" }],
}, 9900).paid, true);
assert.equal(interpretPaymentCheck({
  rows: [{ payment_status: "PARTIAL", payment_amount: "9900.00" }],
}, 9900).paid, false);
assert.equal(interpretPaymentCheck({
  rows: [{ payment_status: "PAID", payment_amount: "100.00" }],
}, 9900).reason, "underpaid");
assert.equal(interpretPaymentCheck({
  paid_amount: 10,
  rows: [{ payment_status: "PAID", payment_amount: "9900.00", payment_id: "1" }],
}, 9900).paid, false);
assert.equal(redactPaymentPayload({
  rows: [{ payment_status: "PAID", p2p_transactions: [{ account_number: "501234", account_bank_name: "Хаан банк" }] }],
}).rows[0].p2p_transactions[0].account_number, undefined);

function memoryDb() {
  const rows = [];
  let credits = 0;
  const days = {};
  return {
    rows,
    credits: () => credits,
    days,
    async countRecent(deviceId) {
      return rows.filter((row) => row.device_id === deviceId && row.status !== "failed").length;
    },
    async findReusable(query) {
      return rows.find((row) => row.device_id === query.deviceId && row.plan === query.plan && row.status === "pending" && row.invoice_id && row.qr_text && (row.access_code || "") === (query.accessCode || "")) || null;
    },
    async insertPending(row) {
      const saved = { id: rows.length + 1, status: "pending", credited_at: null, invoice_id: null, qr_text: "", qr_image: "", urls: [], ...row };
      rows.push(saved);
      return saved;
    },
    async attachInvoice(sender, patch) {
      const row = rows.find((item) => item.sender_invoice_no === sender);
      Object.assign(row, patch);
      return row;
    },
    async markFailed(sender, reason) {
      const row = rows.find((item) => item.sender_invoice_no === sender);
      row.status = "failed";
      row.failure_reason = reason;
    },
    async findBySender(sender) {
      return rows.find((item) => item.sender_invoice_no === sender) || null;
    },
    async findByInvoice(invoiceId) {
      return rows.find((item) => item.invoice_id === invoiceId) || null;
    },
    async findForClient(sender, token) {
      return rows.find((item) => item.sender_invoice_no === sender && item.check_token === token) || null;
    },
    async markChecked(id, paymentStatus) {
      const row = rows.find((item) => item.id === id);
      row.payment_status = paymentStatus;
    },
    async touchCallback(sender) {
      const row = rows.find((item) => item.sender_invoice_no === sender);
      if (row) row.callback_seen_at = "yes";
    },
    async credit(args) {
      const row = rows.find((item) => item.sender_invoice_no === args.sender_invoice_no);
      if (!row) return { ok: false, error: "not_found" };
      if (row.credited_at) {
        return { ok: true, status: "paid", already_credited: true, extended: false, code: row.access_code, plan: row.plan, expires_at: "same", device_registered: true };
      }
      if (args.payment_status !== "PAID" || Number(args.paid_amount) + 0.001 < row.amount_mnt) {
        return { ok: true, status: "pending" };
      }
      credits += 1;
      days[row.sender_invoice_no] = (days[row.sender_invoice_no] || 0) + row.duration_days;
      row.credited_at = "now";
      row.status = "paid";
      row.access_code = row.access_code || "BN-NEW1-CODE";
      row.qpay_payment_id = args.qpay_payment_id;
      return { ok: true, status: "paid", already_credited: false, extended: false, code: row.access_code, plan: row.plan, expires_at: "2099-01-01T00:00:00Z", device_registered: true };
    },
  };
}

function scriptedFetch(steps) {
  return async (url, options) => {
    const step = steps.shift();
    if (!step) throw new Error("unexpected fetch " + url);
    assert.equal(step.url, url);
    if (step.auth === "basic") assert.match(options.headers.Authorization, /^Basic /);
    if (step.auth === "bearer") assert.match(options.headers.Authorization, /^Bearer token$/);
    assert.equal(options.headers && options.headers.Authorization && options.headers.Authorization.includes("secret"), false);
    return {
      ok: step.ok !== false,
      status: step.status || 200,
      async text() { return JSON.stringify(step.body || {}); },
    };
  };
}

const db = memoryDb();
const cache = {};
const invoice = await createPaymentInvoice({
  fetchImpl: scriptedFetch([
    { url: config.baseUrl + "/auth/token", auth: "basic", body: { access_token: "token", expires_in: 3600, refresh_token: "r", refresh_expires_in: 7200 } },
    { url: config.baseUrl + "/invoice", auth: "bearer", body: {
      invoice_id: "inv-1",
      qr_text: "000201010212",
      qr_image: "a".repeat(80),
      urls: [{ name: "Khan bank", description: "Хаан банк", logo: "https://qpay.mn/q/logo/khanbank.png", link: "khanbank://q?qPay_QRcode=000201" }],
    } },
  ]),
  db,
  config,
  tokenCache: cache,
  supabaseUrl: "https://cialgqnavjtxowxtlvhf.supabase.co",
  body: { plan: "1m", device_id: "d-abcdef12", device_label: "Android" },
  nowMs: now,
});
assert.equal(invoice.ok, true);
assert.equal(invoice.sandbox, true);
assert.equal(invoice.amount, 9900);
assert.match(invoice.qr_image, /^data:image\/png;base64,/);
assert.equal(invoice.urls[0].description, "Хаан банк");
assert.equal(db.credits(), 0);

const again = await createPaymentInvoice({
  fetchImpl: scriptedFetch([]),
  db,
  config,
  tokenCache: cache,
  supabaseUrl: "https://cialgqnavjtxowxtlvhf.supabase.co",
  body: { plan: "1m", device_id: "d-abcdef12" },
  nowMs: now + 1000,
});
assert.equal(again.sender_invoice_no, invoice.sender_invoice_no);

const pending = await checkPaymentInvoice({
  fetchImpl: scriptedFetch([
    { url: config.baseUrl + "/payment/check", auth: "bearer", body: { count: 0, rows: [] } },
  ]),
  db,
  config,
  tokenCache: cache,
  body: { sender_invoice_no: invoice.sender_invoice_no, check_token: invoice.check_token },
  nowMs: now + 2000,
});
assert.equal(pending.status, "pending");
assert.equal(db.credits(), 0);

const paid = await confirmPayment({
  fetchImpl: scriptedFetch([
    { url: config.baseUrl + "/payment/check", auth: "bearer", body: { count: 1, paid_amount: 9900, rows: [{ payment_id: "pay-1", payment_status: "PAID", payment_amount: "9900.00", p2p_transactions: [{ account_number: "501234" }] }] } },
  ]),
  db,
  config,
  tokenCache: cache,
  sender: invoice.sender_invoice_no,
  paymentId: "",
  nowMs: now + 3000,
});
assert.equal(paid.status, "paid");
assert.equal(paid.code, "BN-NEW1-CODE");
assert.equal(db.credits(), 1);
assert.equal(db.rows[0].raw_check, undefined);

const second = await checkPaymentInvoice({
  fetchImpl: scriptedFetch([]),
  db,
  config,
  tokenCache: cache,
  body: { sender_invoice_no: invoice.sender_invoice_no, check_token: invoice.check_token },
  nowMs: now + 4000,
});
assert.equal(second.already_credited, true);
assert.equal(db.credits(), 1);
assert.equal(db.days[invoice.sender_invoice_no], 30);

await assert.rejects(() => checkPaymentInvoice({
  fetchImpl: scriptedFetch([]),
  db,
  config,
  tokenCache: cache,
  body: { sender_invoice_no: invoice.sender_invoice_no, check_token: "f".repeat(48) },
}), (error) => error.code === "not_found");

const callbackDb = memoryDb();
const callbackCache = {};
const made = await createPaymentInvoice({
  fetchImpl: scriptedFetch([
    { url: config.baseUrl + "/auth/token", auth: "basic", body: { access_token: "token", expires_in: 3600 } },
    { url: config.baseUrl + "/invoice", auth: "bearer", body: { invoice_id: "inv-cb", qr_text: "QRTEXT", qr_image: "b".repeat(80), urls: [] } },
  ]),
  db: callbackDb,
  config,
  tokenCache: callbackCache,
  supabaseUrl: "https://cialgqnavjtxowxtlvhf.supabase.co",
  body: { plan: "3m", device_id: "d-abcdef12" },
  nowMs: now,
});
await receiveCallback({
  fetchImpl: scriptedFetch([
    { url: config.baseUrl + "/payment/pay-9", auth: "bearer", body: { object_type: "INVOICE", object_id: "inv-cb", payment_status: "PAID" } },
    { url: config.baseUrl + "/payment/check", auth: "bearer", body: { count: 1, paid_amount: 27000, rows: [{ payment_id: "pay-9", payment_status: "PAID", payment_amount: 27000 }] } },
  ]),
  db: callbackDb,
  config,
  tokenCache: callbackCache,
  url: new URL("https://example.test/functions/v1/qpay-callback?qpay_payment_id=pay-9"),
  body: null,
  nowMs: now + 5000,
});
assert.equal(callbackDb.credits(), 1);
assert.equal(callbackDb.days[made.sender_invoice_no], 90);
await receiveCallback({
  fetchImpl: scriptedFetch([]),
  db: callbackDb,
  config,
  tokenCache: callbackCache,
  url: new URL("https://example.test/functions/v1/qpay-callback?s=" + made.sender_invoice_no + "&qpay_payment_id=pay-9"),
  body: null,
  nowMs: now + 6000,
});
assert.equal(callbackDb.credits(), 1);

console.log("qpay tests ok");
