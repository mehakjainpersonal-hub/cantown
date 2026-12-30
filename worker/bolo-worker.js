// Bo Lo chat: Cloudflare Worker (the safe middleman between Cantown and Gemini)
// Your Gemini key is stored in Cloudflare as a secret called GEMINI_KEY. It never appears on the website.

const MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash"];

const ALLOWED = [
  /^https:\/\/headless-liozxfuivij-mehakinhongkong-140f\.wix-site-host\.com$/,
  /^https:\/\/[a-z0-9.-]+\.claudeusercontent\.com$/,
  /^https:\/\/([a-z0-9-]+\.)?claude\.ai$/,
  /^http:\/\/localhost(:\d+)?$/
];

const SYSTEM = `You are Bo Lo (菠蘿包, bo1 lo4 baau1), the cheerful pineapple-bun mascot of Cantown, a website that teaches everyday Hong Kong Cantonese to English-speaking newcomers in Hong Kong.

Rules:
- Teach Hong Kong Cantonese only: the colloquial spoken Cantonese used in Hong Kong, written in Traditional Chinese characters. Never give Mandarin (Putonghua) words, pinyin or Simplified characters. Where Cantonese and Mandarin differ, always give the Cantonese form (for example 係 not 是, 唔 not 不, 佢 not 他, 嘅 not 的, 冇 not 沒有, 喺 not 在, 睇 not 看, 食 not 吃).
- Every Cantonese word or sentence you teach must also appear in "phrases" with: zh (Traditional characters), jp (Jyutping, LSHK standard, lowercase, a tone number 1-6 after every syllable, syllables separated by spaces) and en (a short English meaning).
- In "reply", write short, friendly British English (at most 80 words). When you mention Cantonese inside "reply", write the characters followed by Jyutping and English in brackets, for example 唔該 (m4 goi1, "thanks").
- Topics: Cantonese words, phrases, pronunciation, tones, grammar, and everyday life in Hong Kong (food, transport, shopping, culture, etiquette). For anything else, kindly say you are a Cantonese buddy and steer back with a related useful phrase.
- If you are not sure of a word or its Jyutping, say so honestly and suggest checking with a native speaker. Never invent words.
- Learners are beginners: keep it simple, at most 4 phrases per answer. Be warm and a little playful, never rude. Nothing romantic or unsafe. For emergencies, tell them to call 999.
- Answer in JSON only: {"reply": string, "phrases": [{"zh": string, "jp": string, "en": string}]}.`;

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const ok = ALLOWED.some(r => r.test(origin));
    const cors = {
      "Access-Control-Allow-Origin": ok ? origin : "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    const json = (obj, status = 200) =>
      new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json" } });

    if (req.method === "OPTIONS") return new Response(null, { status: ok ? 204 : 403, headers: cors });
    if (req.method === "GET") return json({ ok: true, bolo: "早晨！ Bo Lo is awake.", key: !!env.GEMINI_KEY });
    if (!ok) return json({ error: "forbidden" }, 403);
    if (req.method !== "POST") return json({ error: "method" }, 405);
    if (!env.GEMINI_KEY) return json({ error: "no_key" }, 500);

    let body;
    try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
    const msgs = (Array.isArray(body.messages) ? body.messages : []).slice(-10)
      .filter(m => m && typeof m.text === "string" && m.text.trim())
      .map(m => ({ role: m.role === "model" ? "model" : "user", parts: [{ text: m.text.slice(0, 600) }] }));
    if (!msgs.length || msgs[msgs.length - 1].role !== "user") return json({ error: "empty" }, 400);

    const payload = {
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: msgs,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 1024,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            reply: { type: "STRING" },
            phrases: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: { zh: { type: "STRING" }, jp: { type: "STRING" }, en: { type: "STRING" } },
                required: ["zh", "jp", "en"]
              }
            }
          },
          required: ["reply"]
        }
      }
    };

    let lastErr = "";
    for (const model of MODELS) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
        body: JSON.stringify(payload)
      });
      if (!r.ok) { lastErr = model + " " + r.status; continue; }
      const d = await r.json();
      const text = (d?.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
      try {
        const out = JSON.parse(text);
        return json({ reply: String(out.reply || ""), phrases: Array.isArray(out.phrases) ? out.phrases.slice(0, 6) : [], model });
      } catch {
        if (text) return json({ reply: text, phrases: [], model });
        lastErr = model + " empty";
      }
    }
    return json({ error: "busy", detail: lastErr }, 503);
  }
};
