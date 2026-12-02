# ZVENTA AI — Creator Workspace

This repository contains a responsive browser interface and a Node.js backend. The project is being upgraded in a feature branch; review the feature list carefully before deploying.

## Included
- `index.html`: responsive ZVENTA AI dashboard with AI chat, SEO assistant, image studio, voice studio, draft post editor, calendar and local project drafts.
- `server.js`: secure server-side provider calls for OpenAI/Anthropic/Gemini text chat, OpenAI image generation and ElevenLabs text-to-speech.
- `.env.example`: environment variable names only; no real credentials.
- Policy templates and `package.json`.

## Run locally
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. A parent/guardian should manage provider accounts and approve any billing. Add authorized credentials only to the server environment.
5. Run `npm start` and open `http://localhost:10000`.

## Server environment
- Text: `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`.
- Images: `OPENAI_API_KEY`, optional `OPENAI_IMAGE_MODEL` (default `gpt-image-1`).
- Voice: `ELEVENLABS_API_KEY`, and either `ELEVENLABS_VOICE_ID` or a voice ID entered by the user. Optional `ELEVENLABS_MODEL_ID`.
- `RATE_LIMIT_PER_MINUTE` controls the simple in-memory per-IP request throttle.

Never put real provider keys in browser code, Git history, screenshots or chat. API access and billing are separate from consumer subscriptions and vary by provider.

## Current feature status
- **Text chat:** uses the selected configured text provider.
- **Image generation:** server route calls the OpenAI Images API; requires a configured key and an account/model with access.
- **Voice generation:** server route calls ElevenLabs text-to-speech and returns MP3 audio; requires a configured key and valid voice ID.
- **SEO assistant:** uses the configured text chat provider to draft platform-specific metadata.
- **Post editor:** accepts local file selection and drafts title/caption/hashtags/mentions/comment/cover fields. It does not upload or publish files.
- **Calendar and project drafts:** stored in the current browser only.

## Not implemented — do not advertise as active
- Video generation or the requested Pro quota of two videos per day. This needs authenticated users, durable server-side quota storage, a video provider and job processing.
- Social account verification, OAuth connections, cross-platform publishing or social analytics. A bio code alone does not grant publishing permissions; official OAuth scopes, platform eligibility and approved APIs are required.
- File upload storage, cloud sync, accounts, subscriptions, payments, admin authentication, production-grade usage metering or multi-user database.
- Audio/video muxing into an MP4. Voice currently downloads separately as MP3.

The Pro card intentionally states that Pro is not activated. Do not remove this status or claim the daily video limit is enforced until the backend exists and is tested.

## Deployment
GitHub Pages can host static files but cannot run this Node backend or keep provider credentials private. Deploy the Node app to a Node-capable service, configure environment secrets there, then test `/api/status`, `/api/chat`, `/api/image` and `/api/voice`. The repository's Pages URL alone will not activate server APIs.

All provider account creation, billing and publishing permissions must comply with provider terms and be managed with a parent or guardian.
