// Vercel serverless function: answers visitor questions about Mostofa Tanim Anik with Gemini.
// The key never reaches the browser. Set GEMINI_API_KEY (and optionally GEMINI_MODEL) in the Vercel project settings.
const SITE = 'https://mostofatanimanik.is-a.dev';
let profile = null;

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', SITE);
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const q = String((req.body && req.body.q) || '').slice(0, 400).trim();
  if (!q) return res.status(400).json({ error: 'empty question' });
  try {
    if (!profile) profile = await (await fetch(SITE + '/llms-full.txt')).text();
    // Models change often: try each in turn until one answers. GEMINI_MODEL (comma separated) overrides the list.
    const models = (process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite,gemini-flash-lite-latest,gemini-flash-latest').split(',');
    let a = '';
    for (const model of models) {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model.trim() + ':generateContent', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: 'You answer questions from visitors to the portfolio of Mostofa Tanim Anik. Use only the profile below. If the answer is not in it, say you do not know and point to the contact links. When asked for his phone number or how to reach him, give his WhatsApp number from the profile and the other contact links. Never give prices, a home address or any other phone number. Reply in the language of the question, in at most 90 words, as plain text without markdown.\n\nPROFILE:\n' + profile }] },
          contents: [{ role: 'user', parts: [{ text: q }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 1200 }
        })
      });
      const j = await r.json();
      const c = j.candidates && j.candidates[0] && j.candidates[0].content;
      a = c && c.parts ? c.parts.map(p => p.text || '').join('').trim() : '';
      if (a) break;
    }
    if (!a) return res.status(502).json({ error: 'no answer' });
    res.status(200).json({ a });
  } catch (e) { res.status(500).json({ error: 'failed' }); }
};
