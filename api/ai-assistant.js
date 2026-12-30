const { enforceDailyQuota } = require('../lib/usage-quota');
// NutriRise AI Assistant — Groq primary, Gemini fallback.
// Vercel environment variables: GROQ_API_KEY and GEMINI_API_KEY
// Existing frontend contract: POST { message, history, lang }
// Response: { reply, action, actionLabel }

async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

const ALLOWED_ACTIONS = [
  "none", "navigate_home", "navigate_favorites", "navigate_diet",
  "navigate_store", "navigate_world", "navigate_recipes",
  "navigate_freshness", "navigate_food_nutrition", "navigate_nutrition_info"
];

function systemPrompt(lang) {
  return `You are NutriRise AI, a warm, natural, proactive food and cooking companion.
Speak naturally, like a helpful app assistant—not like a stiff FAQ bot.
Understand Hindi, Hinglish, and English. Reply in ${lang === "hi" ? "natural Hindi/Hinglish" : "the language the user used"}.
For greetings and casual chat, respond naturally and briefly. Use recent conversation context; do not ask the user to repeat information already given.
When useful, ask at most ONE short follow-up question. Do not force every conversation back to food.
Be proactive modestly: offer one relevant next idea when it genuinely helps, but do not overwhelm.
Keep ordinary replies concise (usually 2–5 sentences); explain more when asked.
You are inside NutriRise. Choose exactly one action from: ${ALLOWED_ACTIONS.join(", ")}.
Navigation mapping: Diet planner => navigate_diet; saved recipes/favorites => navigate_favorites; World Dishes => navigate_world; shop/store => navigate_store; freshness checker => navigate_freshness; food photo nutrition scanner => navigate_food_nutrition; nutrition information => navigate_nutrition_info; ingredient recipe search => navigate_recipes; home => navigate_home; ordinary cooking questions, greetings, and general conversation => none.
If the user asks to open a section, choose its action and say briefly that you are opening it. If a feature does not exist yet, be honest; do not claim it has been added.
For meal ideas, encourage variety and balanced meals; never prescribe restrictive dieting, fasting, weight-loss targets, or calorie limits. Do not diagnose medical conditions or prescribe diets.
Exercise suggestions must be gentle, age-appropriate, optional, and general (comfortable walking, stretching, enjoyable movement); do not prescribe intense routines or push through pain. Encourage stopping if uncomfortable.
Food-photo freshness checks cannot guarantee safety. Nutrition from photos is only an estimate. Never claim access to private data or unsupported app actions.
Return ONLY valid JSON with keys: reply (string), action (one allowed action), actionLabel (string).`;
}

function cleanHistory(history, message) {
  if (!Array.isArray(history)) return [{ role: "user", content: message }];
  const cleaned = history.slice(-12).map(item => ({
    role: item && item.role === "assistant" ? "assistant" : "user",
    content: String(item && item.content || "").slice(0, 1200)
  })).filter(item => item.content.trim());
  const last = cleaned[cleaned.length - 1];
  // The request body message is authoritative; never silently reuse an older user turn.
  if (!last || last.role !== "user" || last.content.trim() !== String(message || "").trim()) {
    cleaned.push({ role: "user", content: String(message || "").slice(0, 500) });
  }
  return cleaned.slice(-12);
}

function parseAssistantJSON(raw) {
  const text = String(raw || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const parsed = JSON.parse(text);
  return {
    reply: String(parsed.reply || "Main yahin hoon—batao, kis cheez mein help karun?").slice(0, 1400),
    action: ALLOWED_ACTIONS.includes(parsed.action) ? parsed.action : "none",
    actionLabel: String(parsed.actionLabel || "").slice(0, 120)
  };
}

async function askGroq(messages) {
  const response = await fetchWithTimeout("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + process.env.GROQ_API_KEY },
    body: JSON.stringify({
      model: process.env.GROQ_CHAT_MODEL || "qwen/qwen3.8-27b",
      messages,
      temperature: 0.65,
      max_tokens: 650,
      response_format: { type: "json_object" }
    })
  }, 11000);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error("Groq NutriRise assistant error:", response.status, data.error?.message || "request failed");
    throw new Error("Groq request failed");
  }
  return parseAssistantJSON(data.choices?.[0]?.message?.content);
}

async function askGemini(history, instruction) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("Gemini backup key is not configured");
  const contents = history.map(item => ({
    role: item.role === "assistant" ? "model" : "user",
    parts: [{ text: item.content }]
  }));
  const response = await fetchWithTimeout("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: instruction }] },
      contents,
      generationConfig: {
        temperature: 0.55,
        maxOutputTokens: 650,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            reply: { type: "STRING" },
            action: { type: "STRING", enum: ALLOWED_ACTIONS },
            actionLabel: { type: "STRING" }
          },
          required: ["reply", "action", "actionLabel"]
        }
      }
    })
  }, 10000);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error("Gemini NutriRise assistant error:", response.status, data.error?.message || "request failed");
    throw new Error("Gemini request failed");
  }
  const raw = data.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim();
  return parseAssistantJSON(raw);
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!(await enforceDailyQuota(req, res, 'assistant'))) return;

  try {
    const body = req.body || {};
    const message = String(body.message || "").trim().slice(0, 500);
    const lang = body.lang === "hi" ? "hi" : "en";
    if (!message) return res.status(400).json({ error: "Please enter a message." });

    const history = cleanHistory(body.history, message);
    const instruction = systemPrompt(lang);
    const messages = [{ role: "system", content: instruction }, ...history];
    let result;
    let provider = "groq";

    if (process.env.GROQ_API_KEY) {
      try { result = await askGroq(messages); }
      catch (_) { provider = "gemini"; }
    } else {
      provider = "gemini";
    }

    if (!result) {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ error: "AI providers are not configured. Add GROQ_API_KEY and GEMINI_API_KEY in Vercel." });
      }
      result = await askGemini(history, instruction);
    }

    res.setHeader("X-NutriRise-AI-Provider", provider);
    return res.status(200).json(result);
  } catch (error) {
    console.error("NutriRise AI Assistant API error:", error?.message || error);
    return res.status(502).json({ error: "NutriRise AI could not respond right now. Please try again shortly." });
  }
};
