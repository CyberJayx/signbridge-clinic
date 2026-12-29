// Vercel serverless proxy. Key server-side only (SIGN_SPEAK_API_KEY env).
// Sign-Speak v1: POST https://api.sign-speak.com/v1/sign/translations
// Auth: Authorization: Bearer <key>. Body {model, input:{data:base64,mime_type}}
// Async 202 -> poll GET /v1/sign/translations/{id} until completed/failed.
const BASE = "https://api.sign-speak.com/v1";
const sleep = ms => new Promise(r => setTimeout(r, ms));
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const key = process.env.SIGN_SPEAK_API_KEY;
  if (!key) return res.status(503).json({ error: "API key not configured on server", code: "NO_KEY" });
  const { videoBase64, mimeType = "video/webm", model = "iris.5.glance" } = req.body || {};
  if (!videoBase64 || typeof videoBase64 !== "string") return res.status(400).json({ error: "videoBase64 required" });
  if (videoBase64.length > 18_000_000) return res.status(413).json({ error: "Video too large — record a shorter clip" });
  const headers = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  try {
    const r = await fetch(`${BASE}/sign/translations`, {
      method: "POST", headers: { ...headers, "Idempotency-Key": crypto.randomUUID() },
      body: JSON.stringify({ model, input: { data: videoBase64, mime_type: mimeType }, hint: "Clinic / emergency communication. Patient describing symptoms." }),
    });
    let job = await r.json().catch(() => ({}));
    if (!r.ok && r.status !== 202) return res.status(r.status).json({ error: job?.error?.message || "Sign-Speak API error", status: r.status });
    for (let i = 0; i < 40 && ["queued", "in_progress"].includes(job.status); i++) {
      await sleep(3000);
      const p = await fetch(`${BASE}/sign/translations/${job.id}`, { headers });
      job = await p.json().catch(() => job);
    }
    if (job.status !== "completed") return res.status(502).json({ error: job?.error?.message || `Translation ${job.status || "timed out"} — try again`, job_id: job.id || null });
    return res.status(200).json({ text: job.text || "", confidence: job.confidence ?? null, segments: job.segments || [], model: job.model || model, job_id: job.id });
  } catch { return res.status(502).json({ error: "Could not reach Sign-Speak API" }); }
}
