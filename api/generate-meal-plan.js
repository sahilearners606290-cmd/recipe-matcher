const { enforceDailyQuota } = require('../lib/usage-quota');
// NutriRise selected-day meal suggestions: Groq primary, Gemini fallback.
// Required Vercel environment variables: GROQ_API_KEY, GEMINI_API_KEY
// Optional: GROQ_CHAT_MODEL, GEMINI_MEAL_MODEL

const DAYS = {
  mon: ["Monday", "सोमवार"], tue: ["Tuesday", "मंगलवार"],
  wed: ["Wednesday", "बुधवार"], thu: ["Thursday", "गुरुवार"],
  fri: ["Friday", "शुक्रवार"], sat: ["Saturday", "शनिवार"],
  sun: ["Sunday", "रविवार"]
};

const DIETS = new Set([
  "balanced", "vegetarian", "non-vegetarian", "mixed",
  "vegan", "high-protein", "gluten-aware"
]);
const CUISINES = new Set([
  "Indian", "any", "Mediterranean", "East Asian", "Mexican"
]);

const SYSTEM_PROMPT = [
  "You are NutriRise, a friendly meal-planning assistant.",
  "Suggest ordinary balanced meals, not restrictive diets.",
  "Never prescribe calorie limits, fasting, supplements, or medical treatment.",
  "Respect the requested food category and foods to avoid.",
  "Do not assume allergies or medical needs.",
  "Return only valid JSON with string fields breakfast, lunch, dinner, movement, and movementNote. movement must be an optional gentle activity such as a comfortable walk or light stretching; movementNote must say it is optional and should stop if uncomfortable.",
  "Keep each meal suggestion short, practical, and suitable for the selected day."
].join(" ");

function parseJson(text) {
  const cleaned = String(text || "")
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first >= 0 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1));
    }
    throw error;
  }
}

function validateMeals(raw) {
  const parsed = parseJson(raw);
  const result = {};

  for (const key of ["breakfast", "lunch", "dinner"]) {
    if (typeof parsed[key] !== "string" || !parsed[key].trim()) {
      throw new Error("AI response is missing " + key);
    }
    result[key] = parsed[key].trim().slice(0, 220);
  }

  result.movement = typeof parsed.movement === "string" ? parsed.movement.trim().slice(0, 120) : "Optional comfortable walk or gentle stretching";
  result.movementNote = typeof parsed.movementNote === "string" ? parsed.movementNote.trim().slice(0, 180) : "Optional only; pause or stop if uncomfortable.";
  return result;
}

async function askGroq(prompt) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not configured");
  }

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + process.env.GROQ_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.GROQ_CHAT_MODEL || "qwen/qwen3.8-27b",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: prompt }
        ],
        temperature: 0.35,
        max_tokens: 450,
        response_format: { type: "json_object" }
      })
    }
  );

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      "Groq " + response.status + ": " +
      (data.error?.message || "request failed")
    );
  }

  return data.choices?.[0]?.message?.content || "";
}

async function askGemini(prompt) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const model = process.env.GEMINI_MEAL_MODEL || "gemini-3.5-flash-lite";
  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    encodeURIComponent(model) +
    ":generateContent?key=" +
    encodeURIComponent(process.env.GEMINI_API_KEY);

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }]
      },
      contents: [{
        role: "user",
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            breakfast: { type: "STRING" },
            lunch: { type: "STRING" },
            dinner: { type: "STRING" },
            movement: { type: "STRING" },
            movementNote: { type: "STRING" }
          },
          required: ["breakfast", "lunch", "dinner", "movement", "movementNote"]
        },
        maxOutputTokens: 450
      }
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      "Gemini " + response.status + ": " +
      (data.error?.message || "request failed")
    );
  }

  return data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("") || "";
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!(await enforceDailyQuota(req, res, 'mealSuggestions'))) return;

  const body = req.body || {};
  const day = String(body.day || "mon").toLowerCase();

  if (!DAYS[day]) {
    return res.status(400).json({ error: "Select a valid day." });
  }

  const isHindi = body.lang === "hi";
  const diet = DIETS.has(String(body.dietaryPreference))
    ? String(body.dietaryPreference)
    : "balanced";
  const cuisine = CUISINES.has(String(body.cuisinePreference))
    ? String(body.cuisinePreference)
    : "Indian";
  const foodsToAvoid = typeof body.foodsToAvoid === "string"
    ? body.foodsToAvoid.slice(0, 180)
    : "";
  const dayName = DAYS[day][isHindi ? 1 : 0];

  const prompt = isHindi
    ? "केवल " + dayName +
      " के लिए नाश्ता, दोपहर का भोजन और रात का खाना सुझाओ। भोजन श्रेणी: " +
      diet + "। व्यंजन शैली: " + cuisine +
      "। जिन चीज़ों से बचना है: " + (foodsToAvoid || "नहीं बताया") +
      "। भारत में आसानी से मिलने वाले भोजन सुझाओ। सरल हिंदी/हिंग्लिश में लिखो। " +
      "कोई कैलोरी लक्ष्य या वजन घटाने की सलाह नहीं। JSON में breakfast, lunch, dinner दो।"
    : "Suggest breakfast, lunch and dinner for " + dayName +
      " only. Food category: " + diet +
      ". Cuisine: " + cuisine +
      ". Foods to avoid: " + (foodsToAvoid || "not specified") +
      ". Use accessible ingredients. Do not give calorie targets or weight-loss advice. " +
      "Return JSON fields breakfast, lunch, dinner.";

  try {
    let meals;
    let provider = "groq";

    try {
      meals = validateMeals(await askGroq(prompt));
    } catch (groqError) {
      console.warn(
        "NutriRise Groq planner failed; trying Gemini:",
        groqError.message
      );
      provider = "gemini";
      meals = validateMeals(await askGemini(prompt));
    }

    res.setHeader("X-NutriRise-AI-Provider", provider);
    return res.status(200).json(meals);
  } catch (error) {
    console.error("NutriRise selected-day planner:", error.message);

    return res.status(503).json({
      error: isHindi
        ? "AI सुझाव अभी उपलब्ध नहीं हैं। API keys और model settings जांचकर फिर कोशिश करें।"
        : "AI suggestions are temporarily unavailable. Check API keys and model settings, then try again."
    });
  }
};
