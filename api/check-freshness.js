const { enforceDailyQuota } = require('../lib/usage-quota');
// RISE Food Freshness Checker - image-based visual assessment only
const config = { api: { bodyParser: { sizeLimit: "5mb" } } };
module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!(await enforceDailyQuota(req, res, 'freshness'))) return;
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "GEMINI_API_KEY missing in Vercel settings" });
  try {
    const { image, lang = "en" } = req.body || {};
    const match = typeof image === "string" && image.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/);
    if (!match) return res.status(400).json({ error: "A JPG, PNG, or WEBP food photo is required" });
    const base64 = match[2].replace(/\s/g, "");
    if (base64.length > 4500000) return res.status(413).json({ error: "Image too large. Choose a smaller photo." });
    const mime = match[1] === "jpg" ? "image/jpeg" : `image/${match[1]}`;
    const prompt = lang === "hi"
      ? 'इस भोजन/खाद्य पदार्थ की तस्वीर का केवल दिखाई देने वाले संकेतों के आधार पर सावधानीपूर्वक आकलन करें। सूंघने, स्वाद, अंदरूनी स्थिति या वास्तविक सुरक्षा का दावा न करें। स्थिति केवल इन तीन में से हो: "Fresh", "Possible Spoilage", "Uncertain"। JSON ही लौटाएं: {"food":"पहचाना गया भोजन","status":"Fresh|Possible Spoilage|Uncertain","assessment":"संक्षिप्त हिंदी आकलन","visibleSigns":["दिखाई देने वाला संकेत"],"storageTips":["सुरक्षित भंडारण सुझाव"],"safetyNote":"फोटो से खाद्य सुरक्षा की गारंटी नहीं मिलती; संदेह होने पर न खाएं।"}. यदि फोटो अस्पष्ट हो तो Uncertain चुनें।'
      : 'Carefully assess this food photo using visible indicators only. Do not claim to smell, taste, inspect internal condition, or guarantee safety. Choose status exactly from Fresh, Possible Spoilage, Uncertain. Return JSON only: {"food":"identified food","status":"Fresh|Possible Spoilage|Uncertain","assessment":"brief visual assessment","visibleSigns":["visible sign"],"storageTips":["safe storage tip"],"safetyNote":"A photo cannot guarantee food safety; if in doubt, do not eat it."}. If unclear, choose Uncertain.';
    const controller = new AbortController(); const timer = setTimeout(()=>controller.abort(), 45000);
    let response, data;
    try {
      response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
        method:"POST", headers:{"Content-Type":"application/json","x-goog-api-key":key},
        body:JSON.stringify({contents:[{parts:[{text:prompt},{inline_data:{mime_type:mime,data:base64}}]}],generationConfig:{temperature:0.1,responseMimeType:"application/json",maxOutputTokens:500}}), signal:controller.signal
      });
      data = await response.json().catch(()=>({}));
    } finally { clearTimeout(timer); }
    if (!response.ok) { const msg=data?.error?.message||"Freshness AI request failed"; return res.status(response.status===429?429:502).json({error:msg}); }
    const raw=data?.candidates?.[0]?.content?.parts?.map(x=>x.text||"").join("").trim();
    if (!raw) return res.status(502).json({error:"AI returned an empty result"});
    const result=JSON.parse(raw);
    if (!["Fresh","Possible Spoilage","Uncertain"].includes(result.status)) result.status="Uncertain";
    result.visibleSigns=Array.isArray(result.visibleSigns)?result.visibleSigns:[];
    result.storageTips=Array.isArray(result.storageTips)?result.storageTips:[];
    result.safetyNote=lang==="hi"?"फोटो से खाद्य सुरक्षा की गारंटी नहीं मिलती। संदेह हो तो न खाएं।":"A photo cannot guarantee food safety. If in doubt, do not eat it.";
    return res.status(200).json(result);
  } catch(error) {
    console.error("Freshness API:",error?.message||error);
    return res.status(error?.name==="AbortError"?504:500).json({error:error?.name==="AbortError"?"Freshness check timed out. Please retry.":"Could not check freshness. Please retry."});
  }
};

module.exports.config = config;
