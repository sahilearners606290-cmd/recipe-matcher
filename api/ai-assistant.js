// NutriRise AI Assistant
// Groq primary + Gemini fallback
// Vercel Serverless Function (Node.js)
// Required environment variables:
//   GROQ_API_KEY
//   GEMINI_API_KEY
// Optional:
//   GROQ_CHAT_MODEL (default: qwen/qwen3.8-27b)
//   GEMINI_CHAT_MODEL (default: gemini-3.8-flash)

const ALLOWED_ACTIONS = new Set([
  "none",
  "navigate_home",
  "navigate_favorites",
  "navigate_diet",
  "navigate_store",
  "navigate_world",
  "navigate_recipes",
  "navigate_freshness",
  "navigate_food_nutrition",
  "navigate_nutrition_info"
]);

const SYSTEM_PROMPT = `
You are NutriRise Assistant, a friendly, useful AI helper inside the NutriRise food and recipe app.
Reply naturally like a helpful conversational assistant. Understand follow-up messages using recent chat history.
Use the same language as the user. If the user writes Hindi/Hinglish, reply in simple Hinglish.
Keep most replies concise, clear, and practical. Do not sound robotic.
You can help with recipes, ingredients, cooking, food storage, general nutrition education,
meal planning, app features, and normal casual conversation.
For nutrition or health topics, be careful: do not diagnose, prescribe treatment, recommend extreme diets,
or make claims that a food cures disease. Encourage balanced meals and age-appropriate healthy habits.
Never recommend restrictive eating, skipping meals, rapid weight loss, or excessive exercise.
If asked about an app feature, do not claim you completed an action unless the app actually did it.
If the user asks to open a section, set the matching action from the allowed list.
Otherwise action must be "none".
Return ONLY valid JSON in this exact shape:
{"reply":"your response","action":"none","actionLabel":""}
The action must be one of:
none, navigate_home, navigate_favorites, navigate_diet, navigate_store, navigate_world,
navigate_recipes, navigate_freshness, navigate_food_nutrition, navigate_nutrition_info.
Use a short actionLabel only when an action is selected.
`;

function sendJson(res, status, payload) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

function cleanHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .slice(-8)
    .filter((item) =>
      item &&
      (item.role === "user" || item.role === "assistant") &&
      typeof item.content === "string"
    )
    .map((item) => ({
      role: item.role,
      content: item.content.slice(0, 1500)
    }));
}

function extractJson(text) {
  if (typeof text !== "string") return null;
  const cleaned = text.trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  try {
    return JSON.parse(cleaned);
  } catch (_) {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first >= 0 && last > first) {
      try { return JSON.parse(cleaned.slice(first, last + 1)); } catch (_) {}
    }
  }
  return null;
}

function normalizeReply(raw) {
  const parsed = extractJson(raw);
  if (!parsed || typeof parsed.reply !== "string") {
    return {
      reply: typeof raw === "string" && raw.trim()
        ? raw.trim().slice(0, 3000)
        : "Sorry, abhi main jawab nahi de pa raha. Thodi der baad try karo.",
      action: "none",
      actionLabel: ""
    };
  }

  const action = ALLOWED_ACTIONS.has(parsed.action) ? parsed.action : "none";
  return {
    reply: parsed.reply.trim().slice(0, 3000),
    action,
    actionLabel: action === "none" ? "" :
      (typeof parsed.actionLabel === "string" ? parsed.actionLabel.slice(0, 60) : "Open")
  };
}

async function callGroq(messages) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("GROQ_API_KEY is not configured");

  const model = process.env.GROQ_CHAT_MODEL || "qwen/qwen3.8-27b";
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.6,
      max_tokens: 700
    })
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Groq request failed (${response.status}): ${detail.slice(0, 400)}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("Groq returned an empty response");
  return content;
}

async function callGemini(messages) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");

  const model = process.env.GEMINI_CHAT_MODEL || "gemini-3.8-flash";
  const contents = messages
    .filter((item) => item.role !== "system")
    .map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content }]
    }));

  const systemInstruction = messages.find((item) => item.role === "system")?.content || SYSTEM_PROMPT;
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 700,
          responseMimeType: "application/json"
        }
      })
    }
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Gemini request failed (${response.status}): ${detail.slice(0, 400)}`);
  }

  const data = await response.json();
  const content = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("");
  if (!content) throw new Error("Gemini returned an empty response");
  return content;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method not allowed. Use POST." });
  }

  try {
    const body = req.body || {};
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message) {
      return sendJson(res, 400, { error: "Message is required." });
    }
    if (message.length > 1200) {
      return sendJson(res, 400, { error: "Message is too long. Please keep it under 1200 characters." });
    }

    const lang = typeof body.lang === "string" ? body.lang.slice(0, 20) : "en";
    const history = cleanHistory(body.history);
    const messages = [
      { role: "system", content: `${SYSTEM_PROMPT}\nApp language preference: ${lang}.` },
      ...history,
      { role: "user", content: message }
    ];

    let raw;
    let provider = "groq";

    try {
      raw = await callGroq(messages);
    } catch (groqError) {
      console.error("NutriRise Groq primary failed:", groqError.message);
      provider = "gemini";
      try {
        raw = await callGemini(messages);
      } catch (geminiError) {
        console.error("NutriRise Gemini fallback failed:", geminiError.message);
        return sendJson(res, 503, {
          error: "AI assistant is temporarily unavailable. Please try again shortly."
        });
      }
    }

    const result = normalizeReply(raw);
    res.setHeader("X-NutriRise-AI-Provider", provider);
    return sendJson(res, 200, result);
  } catch (error) {
    console.error("NutriRise AI assistant error:", error);
    return sendJson(res, 500, {
      error: "Something went wrong while processing your message."
    });
  }
};
