// RISE Smart AI Assistant — Vercel serverless function
// Required Vercel environment variable: GEMINI_API_KEY
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "AI service is temporarily unavailable. Please try again later." });

  try {
    const body = req.body || {};
    const message = String(body.message || "").trim().slice(0, 500);
    const lang = body.lang === "hi" ? "hi" : "en";
    if (!message) return res.status(400).json({ error: "Please enter a message." });

    const allowedActions = [
      "none", "navigate_home", "navigate_favorites", "navigate_diet",
      "navigate_store", "navigate_world", "navigate_recipes",
      "navigate_freshness", "navigate_food_nutrition", "navigate_nutrition_info"
    ];

    const history = Array.isArray(body.history) ? body.history.slice(-4).map(item => ({
      role: item && item.role === "assistant" ? "model" : "user",
      parts: [{ text: String(item && item.content || "").slice(0, 420) }]
    })) : [{ role: "user", parts: [{ text: message }] }];

    const systemInstruction = `
You are NutriRise AI, a friendly cooking and food companion inside the NutriRise app.
Understand English and Hindi/Hinglish. Reply in ${lang === "hi" ? "natural Hindi" : "natural English"} unless the user clearly prefers the other language.
You can navigate the existing app sections. Choose exactly one action from:
${allowedActions.join(", ")}.
Navigation mapping:
- Diet planner / diet section / diet plans => navigate_diet
- saved recipes / favorites => navigate_favorites
- world dishes / dishes by country => navigate_world
- affiliate products / shop / store => navigate_store
- food freshness checker => navigate_freshness
- food photo nutrition scanner => navigate_food_nutrition
- existing nutrition information => navigate_nutrition_info
- ingredient recipe search / recipe matcher => navigate_recipes
- home => navigate_home
- ordinary cooking questions or general conversation => none
If user asks to see/open a section, set the matching navigation action and say briefly that you are opening it.
If user asks you to create a diet plan, navigate to the Diet section and explain that they can explore the available plans there; ask only one useful follow-up if needed.
For recipe questions, give concise, practical cooking guidance. Do not claim you accessed private user data or performed actions that the app does not support.
Food-photo freshness checks cannot guarantee safety. Nutrition from photos is only an estimate. Do not diagnose medical conditions or prescribe restrictive diets; encourage balanced meals and appropriate adult/professional support for health concerns.
Return ONLY valid JSON with keys: reply (string), action (one allowed action), actionLabel (short string, may be empty).
`;
    const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
    const aiResponse = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: history.length ? history : [{ role: "user", parts: [{ text: message }] }],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 512,
          thinkingConfig: { thinkingBudget: 0 },
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              reply: { type: "STRING" },
              action: { type: "STRING", enum: allowedActions },
              actionLabel: { type: "STRING" }
            },
            required: ["reply", "action", "actionLabel"]
          }
        }
      })
    });

    const result = await aiResponse.json().catch(() => ({}));
    if (!aiResponse.ok) {
      const detail = result.error && result.error.message;
      console.error("Gemini NutriRise AI error:", aiResponse.status, detail);
      return res.status(502).json({ error: "NutriRise AI could not respond. Please try again shortly." });
    }

    const raw = result.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim() || "";
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (_) {
      console.error("NutriRise AI returned invalid JSON:", raw.slice(0, 300));
      return res.status(502).json({ error: "NutriRise AI returned an unreadable response. Please try again." });
    }

    const action = allowedActions.includes(parsed.action) ? parsed.action : "none";
    return res.status(200).json({
      reply: String(parsed.reply || "How can I help you with food today?").slice(0, 1400),
      action,
      actionLabel: String(parsed.actionLabel || "").slice(0, 120)
    });
  } catch (error) {
    console.error("NutriRise AI Assistant API error:", error);
    return res.status(500).json({ error: "NutriRise AI ran into a server issue. Please try again." });
  }
}
