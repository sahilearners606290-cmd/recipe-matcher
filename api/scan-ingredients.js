const { enforceDailyQuota } = require('../lib/usage-quota');
// NutriRise Ingredient Scanner — Groq Vision primary + Gemini fallback
// Vercel Serverless Function (CommonJS)
// Required Vercel environment variables:
//   GROQ_API_KEY   (primary)
//   GEMINI_API_KEY (fallback)

const config = {
  api: {
    bodyParser: { sizeLimit: "5mb" }
  }
};

const GROQ_MODEL = "qwen/qwen3.8-27b";
const GEMINI_MODEL = "gemini-3.5-flash-lite";

function parseIngredients(raw) {
  if (typeof raw !== "string" || !raw.trim()) return [];
  let text = raw.trim();
  text = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed.ingredients)) return parsed.ingredients;
  } catch (_) {
    // Try extracting a JSON array/object from surrounding model text.
    const arrayMatch = text.match(/\[[\s\S]*\]/);
    if (arrayMatch) {
      try {
        const parsed = JSON.parse(arrayMatch[0]);
        if (Array.isArray(parsed)) return parsed;
      } catch (_) {}
    }
    const objectMatch = text.match(/\{[\s\S]*\}/);
    if (objectMatch) {
      try {
        const parsed = JSON.parse(objectMatch[0]);
        if (Array.isArray(parsed.ingredients)) return parsed.ingredients;
      } catch (_) {}
    }
  }
  return [];
}

function cleanIngredients(items) {
  return [...new Set(items
    .filter(item => typeof item === "string")
    .map(item => item.trim().replace(/^[-*\d.\s]+/, ""))
    .filter(Boolean))].slice(0, 30);
}

function makePrompt(lang) {
  return lang === "hi"
    ? 'इस तस्वीर में साफ दिखाई देने वाली खाने की सामग्री पहचानो। छिपी हुई सामग्री का अनुमान मत लगाओ। केवल वैध JSON लौटाओ: {"ingredients":["टमाटर","प्याज"]}। यदि कोई सामग्री स्पष्ट नहीं है तो खाली सूची लौटाओ।'
    : 'Identify only food ingredients clearly visible in this image. Do not guess hidden ingredients or sauces. Return valid JSON only in this exact format: {"ingredients":["tomato","onion"]}. If no ingredient is clear, return an empty array.';
}

async function callGroq(base64Image, mimeType, prompt) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY is not configured");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [{
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: { url: `data:${mimeType};base64,${base64Image}` }
            }
          ]
        }],
        temperature: 0.1,
        max_tokens: 400
      }),
      signal: controller.signal
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data?.error?.message || `Groq request failed (${response.status})`;
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }

    const raw = data?.choices?.[0]?.message?.content || "";
    const ingredients = cleanIngredients(parseIngredients(raw));
    if (!ingredients.length) throw new Error("Groq returned no valid ingredient list");
    return ingredients;
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(base64Image, mimeType, prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not configured");

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key
      },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: base64Image } }
          ]
        }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json",
          maxOutputTokens: 256
        }
      }),
      signal: AbortSignal.timeout(30000)
    }
  );

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data?.error?.message || `Gemini request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  const raw = data?.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim() || "";
  const ingredients = cleanIngredients(parseIngredients(raw));
  if (!ingredients.length) throw new Error("Gemini returned no valid ingredient list");
  return ingredients;
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!(await enforceDailyQuota(req, res, 'ingredientScan'))) return;

  const { image, lang = "en" } = req.body || {};
  if (typeof image !== "string") {
    return res.status(400).json({ error: "Image data is required" });
  }

  const match = image.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) return res.status(400).json({ error: "Use a JPG, PNG, or WEBP image" });

  const mimeType = match[1] === "jpg" ? "image/jpeg" : `image/${match[1]}`;
  const base64Image = match[2].replace(/\s/g, "");
  if (base64Image.length > 4500000) {
    return res.status(413).json({ error: "Image too large. Choose a smaller photo." });
  }

  const prompt = makePrompt(lang === "hi" ? "hi" : "en");
  let groqError;

  // Primary provider: Groq Vision.
  if (process.env.GROQ_API_KEY) {
    try {
      const ingredients = await callGroq(base64Image, mimeType, prompt);
      return res.status(200).json({ ingredients, provider: "groq" });
    } catch (error) {
      groqError = error;
      console.error("Groq ingredient scan failed; trying Gemini fallback:", error?.message || error);
    }
  }

  // Backup provider: Gemini. Existing Gemini key remains in use as fallback.
  if (process.env.GEMINI_API_KEY) {
    try {
      const ingredients = await callGemini(base64Image, mimeType, prompt);
      return res.status(200).json({ ingredients, provider: "gemini" });
    } catch (geminiError) {
      console.error("Gemini ingredient scan fallback failed:", geminiError?.message || geminiError);
    }
  }

  if (!process.env.GROQ_API_KEY && !process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: "Add GROQ_API_KEY and GEMINI_API_KEY in Vercel Environment Variables." });
  }

  const message = lang === "hi"
    ? "AI scanner abhi kaam nahi kar raha. Thodi der baad dobara try karein."
    : "The AI scanner is temporarily unavailable. Please try again shortly.";
  return res.status(groqError?.name === "AbortError" ? 504 : 503).json({ error: message });
};

module.exports.config = config;
