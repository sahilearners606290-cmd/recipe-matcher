// NutriRise secure image search proxy for Pexels and Unsplash.
// Configure UNSPLASH_ACCESS_KEY in Vercel. PEXELS_API_KEY is optional when available.
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const query = String(req.query?.query || "").trim().slice(0, 100);
  const kind = req.query?.kind === "exercise" ? "exercise" : "food";
  if (!query) return res.status(400).json({ error: "A search query is required." });

  const searchTerm = kind === "exercise" && !/stretch|walk|yoga|exercise|fitness/i.test(query)
    ? `${query} gentle exercise` : query;

  // Pexels first when a key is configured. The integration is ready for a key later.
  if (process.env.PEXELS_API_KEY) {
    try {
      const pexels = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(searchTerm)}&per_page=1&orientation=landscape`, {
        headers: { Authorization: process.env.PEXELS_API_KEY },
        signal: AbortSignal.timeout(9000)
      });
      if (pexels.ok) {
        const data = await pexels.json();
        const photo = data.photos?.[0];
        const image = photo?.src?.large || photo?.src?.medium;
        if (image) return res.status(200).json({ image, provider: "pexels", photographer: photo.photographer || "", photographerUrl: photo.photographer_url || "" });
      }
    } catch (error) {
      console.warn("Pexels image search unavailable:", error.message);
    }
  }

  if (process.env.UNSPLASH_ACCESS_KEY) {
    try {
      const unsplash = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(searchTerm)}&per_page=1&orientation=landscape`, {
        headers: { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`, "Accept-Version": "v1" },
        signal: AbortSignal.timeout(9000)
      });
      if (unsplash.ok) {
        const data = await unsplash.json();
        const photo = data.results?.[0];
        const image = photo?.urls?.regular || photo?.urls?.small;
        if (image) return res.status(200).json({ image, provider: "unsplash", photographer: photo.user?.name || "", photographerUrl: photo.user?.links?.html || "" });
      }
      if (unsplash.status === 403 || unsplash.status === 401) console.warn("Unsplash credentials or API permission issue:", unsplash.status);
    } catch (error) {
      console.warn("Unsplash image search unavailable:", error.message);
    }
  }

  return res.status(200).json({ image: "", provider: "none", message: "No configured image provider returned a result." });
};
