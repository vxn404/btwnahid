export default async function handler(req, res) {
  const platform = String(req.query.platform || "").toLowerCase();
  const profiles = {
    instagram: "https://www.instagram.com/btwnahiid/",
    tiktok: "https://www.tiktok.com/@btwnahid",
    facebook: "https://www.facebook.com/btwnahid"
  };
  const target = profiles[platform];
  if (!target) return res.status(400).json({ error: "Unsupported platform" });

  const decode = (value) => String(value || "")
    .replace(/&amp;/g, "&")
    .replace(/&#38;/g, "&")
    .replace(/\\u0026/gi, "&")
    .replace(/\\\//g, "/")
    .replace(/&quot;/g, '"')
    .trim();

  const getAttribute = (tag, wanted) => {
    for (const match of tag.matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
      if (match[1].toLowerCase() === wanted.toLowerCase()) {
        return decode(match[2] || match[3] || match[4] || "");
      }
    }
    return "";
  };

  try {
    const response = await fetch(target, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9"
      },
      redirect: "follow",
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error("Profile page unavailable");

    const html = await response.text();
    let image = "";
    const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
    const wanted = new Set(["og:image", "og:image:secure_url", "twitter:image", "twitter:image:src"]);

    for (const tag of metaTags) {
      const key = (getAttribute(tag, "property") || getAttribute(tag, "name")).toLowerCase();
      const value = getAttribute(tag, "content");
      if (wanted.has(key) && value.startsWith("https://")) {
        image = value;
        break;
      }
    }

    if (!image && platform === "instagram") {
      const match = html.match(/"profile_pic_url_hd"\s*:\s*"([^"]+)"/i) ||
                    html.match(/"profile_pic_url"\s*:\s*"([^"]+)"/i);
      if (match) image = decode(match[1]);
    }
    if (!image && platform === "tiktok") {
      const match = html.match(/"avatarLarger"\s*:\s*"([^"]+)"/i) ||
                    html.match(/"avatarMedium"\s*:\s*"([^"]+)"/i);
      if (match) image = decode(match[1]);
    }
    if (!image && platform === "facebook") {
      const match = html.match(/"profilePicLarge"\s*:\s*"([^"]+)"/i) ||
                    html.match(/"profilePicSmall"\s*:\s*"([^"]+)"/i);
      if (match) image = decode(match[1]);
    }

    image = decode(image);
    if (!image.startsWith("https://")) throw new Error("Avatar is not publicly exposed");

    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300, stale-while-revalidate=600");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.status(200).json({ platform, image, updatedAt: new Date().toISOString() });
  } catch (error) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({
      platform,
      error: "This platform did not provide a public profile picture. The last saved picture will remain visible."
    });
  }
}