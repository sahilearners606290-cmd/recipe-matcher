// NutriRise AI daily meal planner — requires GEMINI_API_KEY in Vercel.
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "AI service is temporarily unavailable. Please try again later." });
  const body = req.body || {};
  const day = String(body.day || "today").slice(0, 20);
  const lang = body.lang === "hi" ? "hi" : "en";
  const allowedDiets = new Set(["balanced", "vegetarian", "vegan", "high-protein", "gluten-aware"]);
  const allowedCuisines = new Set(["Indian", "any", "Mediterranean", "East Asian", "Mexican"]);
  const dietaryPreference = allowedDiets.has(String(body.dietaryPreference)) ? String(body.dietaryPreference) : "balanced";
  const cuisinePreference = allowedCuisines.has(String(body.cuisinePreference)) ? String(body.cuisinePreference) : "Indian";
  const prompt = lang === "hi"
    ? `भारत में आसानी से मिलने वाली सामग्री से ${day} के लिए एक सरल, संतुलित दिन का भोजन सुझाव बनाओ। भोजन पसंद: ${dietaryPreference}; व्यंजन शैली: ${cuisinePreference}। बहुत सख्त डाइट या कैलोरी प्रतिबंध न दो। एलर्जी या मेडिकल जरूरतों का अनुमान मत लगाओ। केवल JSON दो: {"breakfast":"...","lunch":"...","dinner":"..."}. हर खाने का सुझाव छोटा और व्यावहारिक हो।`
    : `Create a simple, balanced one-day meal suggestion for ${day} using accessible ingredients. Dietary preference: ${dietaryPreference}; cuisine preference: ${cuisinePreference}. Do not suggest restrictive dieting or calorie limits. Do not assume allergies or medical needs. Return only JSON: {"breakfast":"...","lunch":"...","dinner":"..."}. Keep each meal practical and concise.`;
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.45,
          maxOutputTokens: 350,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: { breakfast: { type: "STRING" }, lunch: { type: "STRING" }, dinner: { type: "STRING" } },
            required: ["breakfast", "lunch", "dinner"]
          }
        }
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("NutriRise meal planner Gemini error:", response.status, data.error?.message);
      return res.status(502).json({ error: "NutriRise AI could not prepare meal suggestions. Please try again." });
    }
    const raw = data.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim() || "";
    const parsed = JSON.parse(raw);
    return res.status(200).json({
      breakfast: String(parsed.breakfast || "").slice(0, 180),
      lunch: String(parsed.lunch || "").slice(0, 180),
      dinner: String(parsed.dinner || "").slice(0, 180)
    });
  } catch (error) {
    console.error("NutriRise meal planner error:", error);
    return res.status(500).json({ error: "NutriRise AI ran into a server issue. Please try again." });
  }
};
