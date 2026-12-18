/** Service-role persistence for qpay_payments. The browser never uses this. */

function unwrap(result) {
  if (result.error) {
    const error = new Error(result.error.message || "db_error");
    error.code = "db_error";
    error.http = 500;
    throw error;
  }
  return result.data;
}

export function createDb(supabase) {
  return {
    async countRecent(deviceId, sinceIso) {
      const result = await supabase
        .from("qpay_payments")
        .select("id", { count: "exact", head: true })
        .eq("device_id", deviceId)
        .gte("created_at", sinceIso);
      if (result.error) unwrap(result);
      return result.count || 0;
    },

    async findReusable(query) {
      let request = supabase
        .from("qpay_payments")
        .select("id,sender_invoice_no,check_token,invoice_id,plan,amount_mnt,duration_days,status,sandbox,device_id,access_code,qr_text,qr_image,urls,credited_at")
        .eq("device_id", query.deviceId)
        .eq("plan", query.plan)
        .eq("status", "pending")
        .gte("created_at", query.since)
        .not("invoice_id", "is", null)
        .order("created_at", { ascending: false })
        .limit(1);
      request = query.accessCode
        ? request.eq("access_code", query.accessCode)
        : request.is("access_code", null);
      const rows = unwrap(await request);
      return rows && rows[0] ? rows[0] : null;
    },

    async insertPending(row) {
      const rows = unwrap(await supabase.from("qpay_payments").insert(row).select("id,sender_invoice_no,check_token,invoice_id,plan,amount_mnt,duration_days,status,sandbox,device_id,access_code,qr_text,qr_image,urls,credited_at"));
      return Array.isArray(rows) ? rows[0] : rows;
    },

    async attachInvoice(sender, patch) {
      const rows = unwrap(await supabase
        .from("qpay_payments")
        .update(patch)
        .eq("sender_invoice_no", sender)
        .select("id,sender_invoice_no,check_token,invoice_id,plan,amount_mnt,duration_days,status,sandbox,device_id,access_code,qr_text,qr_image,urls,credited_at"));
      return rows && rows[0] ? rows[0] : null;
    },

    async markFailed(sender, reason) {
      unwrap(await supabase
        .from("qpay_payments")
        .update({ status: "failed", failure_reason: String(reason || "").slice(0, 80) })
        .eq("sender_invoice_no", sender)
        .eq("status", "pending"));
    },

    async findBySender(sender) {
      const rows = unwrap(await supabase
        .from("qpay_payments")
        .select("id,sender_invoice_no,invoice_id,plan,amount_mnt,status,access_code,device_id,credited_at")
        .eq("sender_invoice_no", sender)
        .limit(1));
      return rows && rows[0] ? rows[0] : null;
    },

    async findByInvoice(invoiceId) {
      const rows = unwrap(await supabase
        .from("qpay_payments")
        .select("id,sender_invoice_no,invoice_id,plan,amount_mnt,status,access_code,device_id,credited_at")
        .eq("invoice_id", invoiceId)
        .limit(1));
      return rows && rows[0] ? rows[0] : null;
    },

    async findForClient(sender, token) {
      const rows = unwrap(await supabase
        .from("qpay_payments")
        .select("id,sender_invoice_no,invoice_id,plan,amount_mnt,status,access_code,device_id,credited_at")
        .eq("sender_invoice_no", sender)
        .eq("check_token", token)
        .limit(1));
      return rows && rows[0] ? rows[0] : null;
    },

    async markChecked(id, paymentStatus) {
      unwrap(await supabase
        .from("qpay_payments")
        .update({
          last_checked_at: new Date().toISOString(),
          payment_status: paymentStatus || null,
        })
        .eq("id", id)
        .is("credited_at", null));
    },

    async touchCallback(sender) {
      unwrap(await supabase
        .from("qpay_payments")
        .update({ callback_seen_at: new Date().toISOString() })
        .eq("sender_invoice_no", sender));
    },

    async credit(args) {
      return unwrap(await supabase.rpc("qpay_credit_payment", {
        p_sender_invoice_no: args.sender_invoice_no,
        p_qpay_payment_id: args.qpay_payment_id,
        p_paid_amount: args.paid_amount,
        p_payment_status: args.payment_status,
        p_raw: args.raw || {},
      }));
    },
  };
}
