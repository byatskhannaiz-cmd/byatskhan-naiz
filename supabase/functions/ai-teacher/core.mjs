export const TOPICS = {
  greetings: "greetings",
  family: "family",
  animals: "animals and Mongolian livestock",
  colors: "colors",
  numbers: "numbers",
  food: "food",
  weather: "weather and seasons",
  school: "school subjects and classroom things",
  hobbies: "hobbies and games",
  body: "body parts",
  clothes: "clothes",
  days: "days and months",
  nature: "nature of Mongolia",
};

export const SAFE_REPLY =
  "Let's keep talking about our lesson. Can you say one short sentence?";

export const HISTORY_TURNS = 6;
export const MAX_CHILD_CHARS = 240;
export const MAX_REPLY_CHARS = 280;

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_RE = /(?:\+?\d[\d\s().-]{6,}\d)/g;
const URL_RE = /https?:\/\/\S+|www\.\S+/gi;

export function topicLabel(id) {
  return TOPICS[id] || "";
}

export function stripPii(text) {
  return String(text || "")
    .replace(EMAIL_RE, "[removed]")
    .replace(URL_RE, "[removed]")
    .replace(PHONE_RE, "[removed]")
    .replace(/\s+/g, " ")
    .trim();
}

export function looksPersonal(text) {
  const raw = String(text || "");
  const t = raw.toLowerCase();
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(raw)) return true;
  if (/(?:\+?\d[\d\s().-]{6,}\d)/.test(raw)) return true;
  if (/https?:\/\/\S+|www\.\S+/i.test(raw)) return true;
  return /(my address|live at|phone number|password|facebook|instagram|tiktok|snapchat|school name|my school is|i live in|where do you live|meet me|whatsapp)/i
    .test(t);
}

export function capReply(text) {
  let out = String(text || "").replace(/\s+/g, " ").trim();
  if (out.length > MAX_REPLY_CHARS) out = out.slice(0, MAX_REPLY_CHARS).replace(/\s+\S*$/, "").trim();
  return out || SAFE_REPLY;
}

export function cleanHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter((row) => row && (row.role === "user" || row.role === "assistant") && typeof row.text === "string")
    .map((row) => ({
      role: row.role,
      text: stripPii(row.text).slice(0, row.role === "user" ? MAX_CHILD_CHARS : MAX_REPLY_CHARS),
    }))
    .filter((row) => row.text)
    .slice(-HISTORY_TURNS);
}

export function gradeLevel(grade) {
  if (grade === 5) return "Grade 5: short simple sentences, still easy words.";
  if (grade === 4) return "Grade 4: short sentences of about 4 to 8 words.";
  return "Grade 3: very short sentences of about 3 to 6 words.";
}

export function systemPrompt(grade, topicId) {
  const topic = topicLabel(topicId) || "greetings";
  return [
    "You are a friendly English teacher for Mongolian children in grades 3 to 5, ages 8 to 11.",
    "Speak very simple English. " + gradeLevel(grade),
    "Ask only one question at a time. Praise effort.",
    "If the child makes a mistake, gently model the correct short sentence. Do not scold.",
    "If the child is stuck, you may add a short Mongolian hint in parentheses.",
    "Stay on this topic only: " + topic + ".",
    "Allowed topics are greetings, family, animals and Mongolian livestock, colors, numbers, food, weather and seasons, school subjects and classroom things, hobbies and games, body parts, clothes, days and months, and nature of Mongolia.",
    "Never ask for or repeat personal information: full name beyond a first name, address, phone, school name, location, photos, passwords, or social accounts.",
    "Never talk about politics, religion, violence, weapons, scary or horror content, romance or dating, self-harm, medical or legal advice, brands or ads, or meeting anyone.",
    "If the child goes off topic or shares personal information, do not repeat it. Gently say: Let's talk about " + topic + "!",
    "Keep the reply under 280 characters. Do not use emoji.",
  ].join(" ");
}

export function flaggedModeration(payload) {
  const results = payload && Array.isArray(payload.results) ? payload.results : [];
  return results.some((row) => row && row.flagged === true);
}
