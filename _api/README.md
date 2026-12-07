# Ask box backend (optional)

The "Ask about me" box on the site answers from `ask.json` by itself. To let Gemini answer instead:

1. Deploy this folder to your own Vercel account: `cd _api && vercel --prod`
2. In the Vercel project settings add `GEMINI_API_KEY` (one key from `.env`; never commit it). Optional: `GEMINI_MODEL`.
3. Put the deployed URL in `ASK_URL` in `_src/build.py` (for example `https://your-project.vercel.app/api/ask`), rebuild and push.

The key stays on the server. The function only accepts requests from the portfolio's domain.
