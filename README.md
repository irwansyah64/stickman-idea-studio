# Stickman Idea Studio — NGONTEN AI

Full-stack starter for a responsive website and installable Progressive Web App (PWA).

## Included
- 10 story genres and AI generation of 10 ideas per request
- Multi-provider AI: Google Gemini and OpenAI
- Auto mode: Gemini first, OpenAI fallback
- Story Builder: production-oriented scene-by-scene script
- Storyboard Builder: shot-by-shot visual breakdown
- Local project archive (browser localStorage)
- Markdown copy/export
- Responsive mobile/tablet/desktop UI
- API keys stay server-side

## Requirements
- Node.js 18+
- Gemini API key and/or OpenAI API key

## Run locally
1. Extract the project.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Add one or both API keys to `.env`.
5. Run `npm run dev`.
6. Open the Vite URL shown in terminal (usually http://localhost:5173).

## Production
- Set environment variables on your hosting provider.
- Run `npm install && npm run build`.
- Run `npm start`.
- The Express server serves `dist` and `/api` from the same origin.
- Deploy to a Node.js host such as Render, Railway, Fly.io, or a VPS.
- Configure HTTPS and a custom domain.
- For an installable PWA, serve over HTTPS. Use browser “Add to Home Screen” / “Install app”.

## AI provider selection
In the app's AI configuration:
- Auto fallback: Gemini first, then OpenAI if Gemini fails.
- Gemini: only Gemini.
- OpenAI: only OpenAI.

Environment variables:
- `GEMINI_API_KEY`
- `OPENAI_API_KEY`
- `GEMINI_MODEL` (default `gemini-2.0-flash`)
- `OPENAI_MODEL` (default `gpt-4o-mini`)
- `AI_PROVIDER` (default `auto`)
- `PORT` (default `8787`)

## Security and production notes
- Never commit `.env` or expose API keys in frontend variables.
- Add authentication, per-user database storage, rate limiting, request quotas, and abuse monitoring before opening a public multi-user deployment.
- The included project archive uses browser localStorage for a first usable version; it is not cloud sync.
- The PWA manifest is included. Add production icons and a service worker before app-store packaging.
- Native iOS/Android store distribution requires a wrapper such as Capacitor and store signing/review.

## API endpoints
- `GET /api/health`
- `POST /api/generate-ideas`
- `POST /api/generate-story`
- `POST /api/storyboard`

## PWA installation
Includes manifest, icon, and service worker. Deploy over HTTPS, open in Safari on iPad, then Share → Add to Home Screen. AI endpoints require internet; only app shell is cached.

## Render deployment
A render.yaml blueprint is included. Create a Blueprint from this project repository and add GEMINI_API_KEY and OPENAI_API_KEY as secret environment variables. Review hosting costs before deployment.