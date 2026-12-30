const { enforceDailyQuota } = require('../lib/usage-quota');
// NutriRise balanced 7-day AI meal planner.
// This endpoint does not create weight-loss or calorie-restriction plans.
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!(await enforceDailyQuota(req, res, 'mealSuggestions'))) return;
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: "AI service is not configured yet." });

  const body = req.body || {};
  const diets = new Set(["balanced", "vegetarian", "vegan", "eggetarian"]);
  const cuisines = new Set(["Indian", "Mediterranean", "East Asian", "any"]);
  const diet = diets.has(String(body.dietaryPreference)) ? String(body.dietaryPreference) : "balanced";
  const cuisine = cuisines.has(String(body.cuisinePreference)) ? String(body.cuisinePreference) : "Indian";
  const avoid = String(body.avoid || "").replace(/[<>]/g, "").slice(0, 160);
  const routine = ["regular", "school", "active"].includes(String(body.routine)) ? String(body.routine) : "regular";
  const hindi = body.lang === "hi";
  const prompt = hindi
    ? "भारत में आसानी से मिलने वाली सामग्री से 7 दिनों का संतुलित भोजन प्लान बनाओ। पसंद: " + diet + "; व्यंजन: " + cuisine + "; इनसे बचें: " + (avoid || "नहीं बताया") + "; दिनचर्या: " + routine + "। हर दिन नाश्ता, दोपहर का भोजन, हल्का नाश्ता और रात का भोजन दो। हर दिन एक वैकल्पिक हल्की गतिविधि का सुझाव भी दो, जैसे आरामदायक टहलना या आसान स्ट्रेचिंग। भोजन विविध और पर्याप्त हो। कैलोरी लक्ष्य, वजन घटाने, भोजन छोड़ने या सख्त प्रतिबंध न सुझाओ। बताए गए परहेज़ वाली चीज़ें शामिल न करो। केवल JSON schema का पालन करो।"
    : "Create a balanced 7-day meal plan using accessible ingredients. Preference: " + diet + "; cuisine: " + cuisine + "; avoid: " + (avoid || "not specified") + "; routine: " + routine + ". Include breakfast, lunch, snack and dinner every day, plus one optional gentle movement idea (such as a comfortable walk or easy stretching) for each day. Keep meals varied and adequate. Do not suggest calorie targets, weight loss, skipping meals or restrictive dieting. Exclude foods listed to avoid. Follow the JSON schema.";
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 35000);
    let response, data;
    try {
      response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.45,
            maxOutputTokens: 2200,
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT", required: ["days"],
              properties: {
                days: {
                  type: "ARRAY", minItems: 7, maxItems: 7,
                  items: {
                    type: "OBJECT", required: ["day", "breakfast", "lunch", "snack", "dinner", "movement"],
                    properties: {
                      day: { type: "STRING" }, breakfast: { type: "STRING" },
                      lunch: { type: "STRING" }, snack: { type: "STRING" }, dinner: { type: "STRING" }, movement: { type: "STRING" }
                    }
                  }
                }
              }
            }
          }
        }),
        signal: controller.signal
      });
      data = await response.json().catch(() => ({}));
    } finally { clearTimeout(timeout); }

    if (!response.ok) {
      console.error("Weekly planner Gemini error:", response.status, data.error && data.error.message);
      return res.status(response.status === 429 ? 429 : 502).json({ error: "AI could not prepare the weekly plan. Please try again." });
    }
    const raw = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
      ? data.candidates[0].content.parts.map(part => part.text || "").join("").trim() : "";
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.days) || parsed.days.length !== 7) {
      return res.status(502).json({ error: "AI returned an incomplete weekly plan." });
    }
    const days = parsed.days.map((day, index) => ({
      day: String(day.day || ("Day " + (index + 1))).slice(0, 24),
      breakfast: String(day.breakfast || "").slice(0, 260),
      lunch: String(day.lunch || "").slice(0, 260),
      snack: String(day.snack || "").slice(0, 260),
      dinner: String(day.dinner || "").slice(0, 260),
      movement: String(day.movement || "A comfortable walk or gentle stretching, optional.").slice(0, 180)
    }));
    if (days.some(day => !day.breakfast || !day.lunch || !day.snack || !day.dinner)) {
      return res.status(502).json({ error: "AI returned an incomplete meal. Please try again." });
    }
    return res.status(200).json({ days });
  } catch (error) {
    console.error("NutriRise weekly planner error:", error && error.message || error);
    return res.status(error && error.name === "AbortError" ? 504 : 500).json({
      error: error && error.name === "AbortError" ? "Weekly plan timed out. Please try again." : "Could not create the weekly plan."
    });
  }
};