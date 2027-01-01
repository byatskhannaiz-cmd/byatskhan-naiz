import { createClient } from "npm:@supabase/supabase-js@2.86.0";
import {
  MAX_CHILD_CHARS,
  SAFE_REPLY,
  capReply,
  cleanHistory,
  flaggedModeration,
  looksPersonal,
  stripPii,
  systemPrompt,
  topicLabel,
} from "./core.mjs";

const DEFAULT_ORIGINS = ["https://byatskhannaiz-cmd.github.io"];
const OPENAI_URL = "https://api.openai.com/v1";

function allowedOrigins() {
  const extra = String(Deno.env.get("AI_TEACHER_ALLOWED_ORIGINS") || Deno.env.get("QPAY_ALLOWED_ORIGINS") || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return new Set(DEFAULT_ORIGINS.concat(extra));
}

function corsHeaders(req: Request) {
  const origin = req.headers.get("Origin") || "";
  const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  const headers: Record<string, string> = {
    Vary: "Origin",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  if (origin && (local || allowedOrigins().has(origin))) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function json(req: Request, status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(req), "Content-Type": "application/json; charset=utf-8" },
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
  const keys = new Set<string>();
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

function clientAuthorized(req: Request) {
  const keys = acceptedClientKeys();
  if (!keys.size) return false;
  const apiKey = req.headers.get("apikey") || "";
  const header = req.headers.get("Authorization") || "";
  const bearer = /^bearer\s+/i.test(header) ? header.replace(/^bearer\s+/i, "").trim() : "";
  return keys.has(apiKey) || keys.has(bearer);
}

function openaiKey() {
  return String(Deno.env.get("OPENAI_API_KEY") || "").trim();
}

function openaiModel() {
  return String(Deno.env.get("OPENAI_MODEL") || "gpt-6-luna").trim() || "gpt-6-luna";
}

async function openai(path: string, body: unknown) {
  const key = openaiKey();
  const res = await fetch(OPENAI_URL + path, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    const err = new Error("openai_http");
    (err as any).status = res.status;
    throw err;
  }
  return data;
}

async function moderate(text: string) {
  const data = await openai("/moderations", {
    model: "omni-moderation-latest",
    input: text,
  });
  return flaggedModeration(data);
}

function outputText(data: any) {
  if (data && typeof data.output_text === "string" && data.output_text.trim()) return data.output_text;
  const chunks: string[] = [];
  const output = data && Array.isArray(data.output) ? data.output : [];
  for (const item of output) {
    const content = item && Array.isArray(item.content) ? item.content : [];
    for (const part of content) {
      if (part && typeof part.text === "string") chunks.push(part.text);
    }
  }
  return chunks.join(" ").trim();
}

async function ownerOrFlag(supabase: ReturnType<typeof createClient>, body: any) {
  const flag = await supabase.rpc("ai_teacher_flag_on");
  if (flag.error) return { ok: false, status: 503, error: "not_ready" };
  if (flag.data === true) return { ok: true, status: 200, error: "" };
  const password = String(body && body.admin_password || "").slice(0, 200);
  if (!password) return { ok: false, status: 403, error: "disabled" };
  const check = await supabase.rpc("_admin_check", { p_password: password });
  if (check.error) return { ok: false, status: 503, error: "not_ready" };
  if (check.data === true) return { ok: true, status: 200, error: "" };
  return { ok: false, status: 403, error: "disabled" };
}

function usageTokens(data: any) {
  const usage = (data && data.usage) || {};
  const input = Number(usage.input_tokens || usage.prompt_tokens || 0) || 0;
  const output = Number(usage.output_tokens || usage.completion_tokens || 0) || 0;
  return { input, output };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(req) });
  }
  if (req.method !== "POST") return json(req, 405, { ok: false, error: "method" });
  if (!clientAuthorized(req)) return json(req, 401, { ok: false, error: "unauthorized" });

  const url = Deno.env.get("SUPABASE_URL") || "";
  const key = serviceKey();
  if (!url || !key) return json(req, 503, { ok: false, error: "not_ready" });

  let body: any = {};
  try {
    body = await req.json();
  } catch {
    return json(req, 400, { ok: false, error: "bad_json" });
  }

  const action = String(body.action || "chat");
  const deviceId = String(body.device_id || "").trim().slice(0, 64);
  const accessCode = String(body.access_code || "").trim().slice(0, 32);
  const childSlot = Number(body.child_slot || 1);
  const grade = Number(body.grade || 0);
  const topic = String(body.topic || "").trim();
  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  const allowed = await ownerOrFlag(supabase, body);
  if (!allowed.ok) return json(req, allowed.status, { ok: false, error: allowed.error });

  if (action === "status") {
    const { data, error } = await supabase.rpc("ai_teacher_status", {
      p_device_id: deviceId,
      p_access_code: accessCode,
      p_child_slot: childSlot,
    });
    if (error || !data) return json(req, 503, { ok: false, error: "not_ready" });
    return json(req, 200, data);
  }

  if (action === "report") {
    const { data, error } = await supabase.rpc("ai_teacher_save_report", {
      p_device_id: deviceId,
      p_access_code: accessCode,
      p_grade: grade,
      p_topic: topic,
      p_reply: String(body.reply || "").slice(0, 400),
      p_reason: String(body.reason || "other"),
    });
    if (error || !data) return json(req, 503, { ok: false, error: "not_ready" });
    return json(req, data.ok ? 200 : 400, data);
  }

  if (action !== "chat") return json(req, 400, { ok: false, error: "bad_action" });
  if (grade < 3 || grade > 5) return json(req, 400, { ok: false, error: "bad_grade" });
  if (!topicLabel(topic)) return json(req, 400, { ok: false, error: "bad_topic" });

  if (!openaiKey()) return json(req, 503, { ok: false, error: "not_ready" });

  const turn = await supabase.rpc("ai_teacher_begin_turn", {
    p_device_id: deviceId,
    p_access_code: accessCode,
    p_child_slot: childSlot,
  });
  if (turn.error || !turn.data) return json(req, 503, { ok: false, error: "not_ready" });
  if (turn.data.ok !== true) {
    const status = turn.data.error === "rate_limited" ? 429 : turn.data.error === "limit_reached" ? 200 : 400;
    return json(req, status, turn.data);
  }

  const rawChild = String(body.text || "").slice(0, MAX_CHILD_CHARS);
  const child = stripPii(rawChild);
  const history = cleanHistory(body.history);
  const minutes = {
    minutes_left: turn.data.minutes_left,
    seconds_left: turn.data.seconds_left,
    daily_minutes: turn.data.daily_minutes,
  };

  if (!child) {
    return json(req, 200, { ok: true, reply: "Please say one short sentence.", blocked: false, ...minutes });
  }

  if (looksPersonal(rawChild) || looksPersonal(child)) {
    return json(req, 200, {
      ok: true,
      reply: "Let's talk about " + topicLabel(topic) + "! Please do not share personal information.",
      blocked: true,
      ...minutes,
    });
  }

  try {
    if (await moderate(child)) {
      return json(req, 200, { ok: true, reply: SAFE_REPLY, blocked: true, ...minutes });
    }

    const input = history.map((row) => ({
      role: row.role,
      content: row.text,
    }));
    input.push({ role: "user", content: child });

    const generated = await openai("/responses", {
      model: openaiModel(),
      reasoning: { effort: "none" },
      instructions: systemPrompt(grade, topic),
      input,
      max_output_tokens: 120,
    });
    const tokens = usageTokens(generated);
    await supabase.rpc("ai_teacher_add_tokens", {
      p_device_id: deviceId,
      p_access_code: accessCode,
      p_child_slot: childSlot,
      p_tokens_in: tokens.input,
      p_tokens_out: tokens.output,
    });

    let reply = capReply(outputText(generated));
    if (await moderate(reply)) reply = SAFE_REPLY;
    return json(req, 200, { ok: true, reply, blocked: false, ...minutes });
  } catch {
    return json(req, 503, { ok: false, error: "not_ready", ...minutes });
  }
});
