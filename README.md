# Stickman Idea Studio — NGONTEN AI

Full-stack starter for a responsive website and installable Progressive Web App (PWA).

## Included
- 10 story genres and AI generation of 10 ideas per request
- Gemini API integration (free tier where available)
- Story Builder: production-oriented scene-by-scene script
- Storyboard Builder: shot-by-shot visual breakdown
- Local project archive (browser localStorage)
- Markdown copy/export
- Responsive mobile/tablet/desktop UI
- API keys stay server-side

## Requirements
- Node.js 18+
- Gemini API key from Google AI Studio

## Run locally
1. Run `npm install`.
2. Copy `.env.example` to `.env`.
3. Add your Gemini API key to `.env`.
4. Run `npm run dev`.
5. Open the Vite URL shown in terminal.

## Production
- Set `GEMINI_API_KEY` as a secret environment variable on your host.
- Run `npm install && npm run build`.
- Run `npm start`.
- The Express server serves `dist` and `/api` from the same origin.
- Deploy over HTTPS to use the PWA install flow.

## AI provider
The free-hosting setup uses Gemini only by default. The configured model is `gemini-3.5-flash-lite`; verify free-tier eligibility and quotas in your Google AI Studio account. Do not enable Google Cloud billing if you want to keep API usage at $0. The Gemini free tier has usage limits and availability can vary.

## Environment variables
- `GEMINI_API_KEY`
- `GEMINI_MODEL` (default `gemini-3.5-flash-lite`)
- `AI_PROVIDER` (default `gemini`)
- `PORT` (default `8787`)

## Security and limitations
- Never commit `.env` or expose API keys in frontend variables.
- Add authentication, per-user database storage, rate limiting, request quotas, and abuse monitoring before opening a public multi-user deployment.
- Projects are saved in browser localStorage on the device; they do not sync to the cloud.
- AI features require an internet connection.
- Native iOS/Android store distribution requires a wrapper such as Capacitor and store signing/review.

## API endpoints
- `GET /api/health`
- `POST /api/generate-ideas`
- `POST /api/generate-story`
- `POST /api/storyboard`

## PWA installation
Deploy over HTTPS, open in Safari on iPad, then Share → Add to Home Screen. Only the app shell is cached.

## Render free deployment
Create a Blueprint from this GitHub repository. The blueprint specifies Render's Free web service plan. Free services sleep after inactivity and may take about a minute to wake. Review the provider's current usage limits before deployment.