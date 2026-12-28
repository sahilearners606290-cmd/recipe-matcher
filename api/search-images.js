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

  const requested = Math.max(1, Math.min(12, Number.parseInt(req.query?.per_page, 10) || 8));

  // Exercise demonstrations: prefer openly licensed GIFs from Openverse.
  // GIF availability is not guaranteed; the UI keeps the written steps as fallback.
  if (kind === "exercise") {
    try {
      const openverseUrl = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(searchTerm)}&extension=gif&page_size=${requested}&mature=false`;
      const openverse = await fetch(openverseUrl, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(9000) });
      if (openverse.ok) {
        const data = await openverse.json();
        const gifs = (data.results || []).filter(item => item?.url && /gif/i.test(item?.mimetype || item?.url));
        const images = gifs.map(item => item.url).slice(0, requested);
        return res.status(200).json({ image: images[0] || "", images, provider: images.length ? "openverse" : "none", attribution: gifs[0] ? { creator: gifs[0].creator || "", license: gifs[0].license || "", source: gifs[0].foreign_landing_url || "" } : null });
      }
    } catch (error) {
      console.warn("Openverse exercise GIF search unavailable:", error.message);
    }
    return res.status(200).json({ image: "", images: [], provider: "none" });
  }
  const images = [];
  const seen = new Set();

  // Pexels first. Return multiple candidates so the client can assign a unique
  // image to each dish instead of receiving the same first result repeatedly.
  if (process.env.PEXELS_API_KEY) {
    try {
      const pexels = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(searchTerm)}&per_page=${requested}&orientation=landscape`, {
        headers: { Authorization: process.env.PEXELS_API_KEY },
        signal: AbortSignal.timeout(9000)
      });
      if (pexels.ok) {
        const data = await pexels.json();
        for (const photo of data.photos || []) {
          const image = photo?.src?.large || photo?.src?.medium;
          if (image && !seen.has(image)) { seen.add(image); images.push(image); }
        }
      }
    } catch (error) {
      console.warn("Pexels image search unavailable:", error.message);
    }
  }

  if (process.env.UNSPLASH_ACCESS_KEY && images.length < requested) {
    try {
      const remaining = requested - images.length;
      const unsplash = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(searchTerm)}&per_page=${remaining}&orientation=landscape`, {
        headers: { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`, "Accept-Version": "v1" },
        signal: AbortSignal.timeout(9000)
      });
      if (unsplash.ok) {
        const data = await unsplash.json();
        for (const photo of data.results || []) {
          const image = photo?.urls?.regular || photo?.urls?.small;
          if (image && !seen.has(image)) { seen.add(image); images.push(image); }
        }
      } else if (unsplash.status === 403 || unsplash.status === 401) {
        console.warn("Unsplash credentials or API permission issue:", unsplash.status);
      }
    } catch (error) {
      console.warn("Unsplash image search unavailable:", error.message);
    }
  }

  // Public-domain / Creative Commons fallback keeps recipe cards usable without paid image keys.
  const attributions = [];
  if (images.length < requested) {
    try {
      const remaining = requested - images.length;
      const openverseUrl = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(searchTerm)}&page_size=${remaining}&mature=false`;
      const openverse = await fetch(openverseUrl, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(9000) });
      if (openverse.ok) {
        const data = await openverse.json();
        for (const item of data.results || []) {
          const image = item?.thumbnail || item?.url;
          const license = String(item?.license || "").toLowerCase();
          const allowedLicense = ["cc0", "by", "by-sa", "public-domain", "pdm"].includes(license);
          if (image && allowedLicense && !seen.has(image)) {
            seen.add(image); images.push(image);
            attributions.push({ image, creator: item.creator || "", license: item.license || "", source: item.foreign_landing_url || "" });
          }
        }
      }
    } catch (error) { console.warn("Openverse food image fallback unavailable:", error.message); }
  }
  return res.status(200).json({ image: images[0] || "", images, attributions, provider: images.length ? (attributions.length ? "openverse-or-image-search" : "image-search") : "none" });
};
