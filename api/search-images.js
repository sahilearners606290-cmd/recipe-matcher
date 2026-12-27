// NutriRise secure image search proxy: optional Pexels, Unsplash, then Openverse.
// Openverse supports anonymous image search; no Openverse key is required.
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
  const images = [];
  const imageDetails = [];
  const seen = new Set();
  const addImage = (url, details = {}) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    images.push(url);
    imageDetails.push({ url, ...details });
  };

  // Pexels remains optional for installations that already have a key.
  if (kind === "food" && process.env.PEXELS_API_KEY) {
    try {
      const pexels = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(searchTerm)}&per_page=${requested}&orientation=landscape`, {
        headers: { Authorization: process.env.PEXELS_API_KEY },
        signal: AbortSignal.timeout(9000)
      });
      if (pexels.ok) {
        const data = await pexels.json();
        for (const photo of data.photos || []) {
          addImage(photo?.src?.large || photo?.src?.medium, { provider: "Pexels", pageUrl: photo?.url || "" });
        }
      }
    } catch (error) {
      console.warn("Pexels image search unavailable:", error.message);
    }
  }

  // Unsplash is used for food photos. It does not provide exercise GIFs.
  if (kind === "food" && process.env.UNSPLASH_ACCESS_KEY && images.length < requested) {
    try {
      const remaining = requested - images.length;
      const unsplash = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(searchTerm)}&per_page=${remaining}&orientation=landscape`, {
        headers: { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`, "Accept-Version": "v1" },
        signal: AbortSignal.timeout(9000)
      });
      if (unsplash.ok) {
        const data = await unsplash.json();
        for (const photo of data.results || []) {
          addImage(photo?.urls?.regular || photo?.urls?.small, {
            provider: "Unsplash",
            pageUrl: photo?.links?.html || "",
            creator: photo?.user?.name || "",
            creatorUrl: photo?.user?.links?.html || ""
          });
        }
      } else {
        console.warn("Unsplash image search returned:", unsplash.status);
      }
    } catch (error) {
      console.warn("Unsplash image search unavailable:", error.message);
    }
  }

  // Openverse is the final food-photo fallback and the GIF source for exercise.
  if ((kind === "exercise" || images.length < requested)) {
    try {
      const params = new URLSearchParams({
        q: searchTerm,
        page_size: String(requested - images.length || requested),
        mature: "false"
      });
      if (kind === "exercise") params.set("extension", "gif");
      const openverse = await fetch(`https://api.openverse.org/v1/images/?${params.toString()}`, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(12000)
      });
      if (openverse.ok) {
        const data = await openverse.json();
        for (const item of data.results || []) {
          addImage(item?.url, {
            provider: "Openverse",
            title: item?.title || "",
            creator: item?.creator || "",
            creatorUrl: item?.creator_url || "",
            pageUrl: item?.foreign_landing_url || item?.detail_url || "",
            license: item?.license || "",
            licenseVersion: item?.license_version || "",
            licenseUrl: item?.license_url || "",
            attribution: item?.attribution || "",
            filetype: item?.filetype || ""
          });
        }
      } else {
        console.warn("Openverse image search returned:", openverse.status);
      }
    } catch (error) {
      console.warn("Openverse image search unavailable:", error.message);
    }
  }

  return res.status(200).json({
    image: images[0] || "",
    images,
    imageDetails,
    provider: imageDetails[0]?.provider || "none"
  });
};
