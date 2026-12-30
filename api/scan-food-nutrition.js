const { enforceDailyQuota } = require('../lib/usage-quota');
// RISE Food Nutrition Scanner - image-based approximate nutrition
const config = { api: { bodyParser: { sizeLimit: "5mb" } } };
module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!(await enforceDailyQuota(req, res, 'nutrition'))) return;
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "GEMINI_API_KEY missing in Vercel settings" });
  try {
    const { image, lang = "en" } = req.body || {};
    const match = typeof image === "string" && image.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/);
    if (!match) return res.status(400).json({ error: "A JPG, PNG, or WEBP food photo is required" });
    const base64=match[2].replace(/\s/g, "");
    if(base64.length>4500000) return res.status(413).json({error:"Image too large. Choose a smaller photo."});
    const mime=match[1]==="jpg"?"image/jpeg":`image/${match[1]}`;
    const prompt=lang==="hi"
      ? 'तस्वीर में दिख रहे तैयार भोजन को पहचानें और केवल दिखाई देने वाली सामग्री के आधार पर पोषण का मोटा अनुमान दें। मात्रा और छिपे तेल/सामग्री अनिश्चित हैं, इसलिए सटीकता का दावा न करें। JSON ही लौटाएं: {"food":"भोजन का नाम","ingredients":"दिखाई देने वाली सामग्री","perServing":{"calories":number,"protein_g":number,"carbs_g":number,"fat_g":number,"fiber_g":number},"note":"यह फोटो-आधारित अनुमान है; वास्तविक मात्रा और सामग्री से मान बदलेंगे।"}. यदि भोजन पहचानना संभव न हो तो स्पष्ट लिखें और अनुमानित मान सावधानी से दें।'
      : 'Identify the prepared food visible in this image and estimate nutrition approximately from visible ingredients only. Portion size and hidden oil/ingredients are unknown; do not claim precision. Return JSON only: {"food":"dish name","ingredients":"visible ingredients","perServing":{"calories":number,"protein_g":number,"carbs_g":number,"fat_g":number,"fiber_g":number},"note":"Photo-based estimate only; actual values vary with portion size and ingredients."}. If the food is unclear, say so and keep estimates cautious.';
    const controller=new AbortController(); const timer=setTimeout(()=>controller.abort(),45000);
    let response,data;
    try {
      response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",{
        method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},
        body:JSON.stringify({contents:[{parts:[{text:prompt},{inline_data:{mime_type:mime,data:base64}}]}],generationConfig:{temperature:0.2,responseMimeType:"application/json",maxOutputTokens:400}}),signal:controller.signal
      });
      data=await response.json().catch(()=>({}));
    } finally {clearTimeout(timer);}
    if(!response.ok){const msg=data?.error?.message||"Nutrition AI request failed";return res.status(response.status===429?429:502).json({error:msg});}
    const raw=data?.candidates?.[0]?.content?.parts?.map(x=>x.text||"").join("").trim();
    if(!raw)return res.status(502).json({error:"AI returned an empty nutrition result"});
    const result=JSON.parse(raw); const n=result.perServing||{};
    for(const k of ["calories","protein_g","carbs_g","fat_g","fiber_g"]) if(!Number.isFinite(Number(n[k]))) n[k]=0;
    result.perServing=n;
    result.note=lang==="hi"?"ये फोटो-आधारित अनुमान हैं। मात्रा, तेल और छिपी सामग्री के कारण वास्तविक मान अलग हो सकते हैं।":"Photo-based estimates only. Actual values vary with portion size, oil, and hidden ingredients.";
    return res.status(200).json(result);
  } catch(error){
    console.error("Photo nutrition API:",error?.message||error);
    return res.status(error?.name==="AbortError"?504:500).json({error:error?.name==="AbortError"?"Nutrition scan timed out. Please retry.":"Could not estimate nutrition. Please retry."});
  }
};

module.exports.config = config;
