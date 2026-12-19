export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const password = process.env.AVATAR_ADMIN_PASSWORD;
  const token = process.env.GITHUB_TOKEN;
  if (!password || !token) {
    return res.status(503).json({ error: "One-time setup is incomplete. Add AVATAR_ADMIN_PASSWORD and GITHUB_TOKEN in Vercel." });
  }

  const supplied = String(req.body?.password || "");
  const crypto = await import("node:crypto");
  const a = Buffer.from(supplied);
  const b = Buffer.from(password);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: "Wrong password." });
  }

  const slot = String(req.body?.slot || "");
  const allowed = new Set(["website", "instagram", "discord", "tiktok", "facebook"]);
  if (!allowed.has(slot)) return res.status(400).json({ error: "Choose a valid profile." });

  const mime = String(req.body?.mime || "");
  const extByMime = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
  const ext = extByMime[mime];
  const image = String(req.body?.image || "");
  if (!ext || !/^[A-Za-z0-9+/]+=*$/.test(image) || image.length > 2_100_000) {
    return res.status(400).json({ error: "Use a JPG, PNG or WEBP image under 1.5 MB." });
  }

  const repo = "vxn404/btwnahid";
  const branch = "main";
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json"
  };
  const apiUrl = path => `https://api.github.com/repos/${repo}/contents/${path}`;

  try {
    const imagePath = `avatars/${slot}.${ext}`;
    const oldImage = await fetch(apiUrl(imagePath), { headers });
    const imageSha = oldImage.ok ? (await oldImage.json()).sha : undefined;
    if (!oldImage.ok && oldImage.status !== 404) throw new Error("Could not check the existing image.");

    const uploadBody = {
      message: `Update ${slot} profile picture`,
      content: image,
      branch
    };
    if (imageSha) uploadBody.sha = imageSha;
    const upload = await fetch(apiUrl(imagePath), { method: "PUT", headers, body: JSON.stringify(uploadBody) });
    if (!upload.ok) throw new Error("GitHub could not save the image. Check the token permissions.");

    const configPath = "avatar-overrides.json";
    const configResponse = await fetch(apiUrl(configPath), { headers });
    let config = {};
    let configSha;
    if (configResponse.ok) {
      const current = await configResponse.json();
      configSha = current.sha;
      config = JSON.parse(Buffer.from(current.content, "base64").toString("utf8"));
    } else if (configResponse.status !== 404) {
      throw new Error("Could not read the avatar settings.");
    }

    config[slot] = `/avatars/${slot}.${ext}?v=${Date.now()}`;
    const saveConfig = await fetch(apiUrl(configPath), {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: "Save profile picture settings",
        content: Buffer.from(JSON.stringify(config, null, 2) + "\n").toString("base64"),
        branch,
        ...(configSha ? { sha: configSha } : {})
      })
    });
    if (!saveConfig.ok) throw new Error("The image uploaded, but the settings could not be saved. Please press Save again.");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ ok: true, message: "Saved. Your website will update after deployment.", image: config[slot] });
  } catch (error) {
    return res.status(502).json({ error: error.message || "Could not save this picture." });
  }
}
