export default async function handler(req, res) {
  const platform = String(req.query.platform || "").toLowerCase();
  const profiles = {
    instagram: "https://www.instagram.com/btwnahiid/",
    tiktok: "https://www.tiktok.com/@btwnahid",
    facebook: "https://www.facebook.com/btwnahid"
  };
  const target = profiles[platform];
  if (!target) return res.status(400).json({ error: "Unsupported platform" });

  try {
    const response = await fetch(target, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml"
      },
      redirect: "follow"
    });
    if (!response.ok) throw new Error("Profile page unavailable");
    const html = await response.text();
    const tags = [...html.matchAll(/<meta\\b[^>]*(?:property|name)=["'](?:og:image|twitter:image)["'][^>]*>/gi)];
    let image = "";
    for (const match of tags) {
      const tag = match[0];
      const content = tag.match(/content=["']([^"']+)["']/i);
      if (content && /^https:\\/\\//i.test(content[1])) {
        image = content[1].replace(/&amp;/g, "&").replace(/\\u0026/g, "&");
        break;
      }
    }
    if (!image) {
      const fallback = html.match(/https?:\\?\\?["']?[^"'\\s<>]+(?:cdninstagram|tiktokcdn|fbcdn)[^"'\\s<>]+/i);
      if (fallback) image = fallback[0].replace(/\\u0026/g, "&");
    }
    if (!image) throw new Error("Public avatar not exposed by this profile page");
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300, stale-while-revalidate=600");
    return res.status(200).json({ platform, image });
  } catch (error) {
    return res.status(502).json({ error: "Could not refresh this profile picture" });
  }
}