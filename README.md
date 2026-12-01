# VEXORA AI — Flat-Root Platform Starter

All project files are at the ZIP root. There are **no nested folders** in this package.

## What is included
- `index.html` — responsive black/purple multi-tool dashboard.
- `server.js` — Node.js backend with provider adapters for OpenAI Responses, Anthropic Messages and Gemini generateContent text chat.
- `package.json` — server dependencies and start command.
- `.env.example` — names of provider settings; contains no real keys.
- `.gitignore` — prevents `.env` and dependencies from being committed.
- Policy templates: privacy, terms, acceptable use, AI transparency, security, social media, cookie notice and moderation.

## Run locally
1. Install Node.js 20+.
2. Extract ZIP. Open a terminal in the extracted root folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. A parent/guardian should create and manage any provider accounts and approve possible billing. Put only keys they authorize into `.env`.
6. Run `npm start`.
7. Open `http://localhost:10000`.

## Provider key names
- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY`
- `GEMINI_API_KEY`

Optional model overrides:
- `OPENAI_MODEL`
- `ANTHROPIC_MODEL`
- `GEMINI_MODEL`

The defaults are examples and may need changing to models enabled for your account. Model access and billing vary by provider. API access is separate from consumer chat subscriptions. Never share real keys in chat or commit `.env`.

## Publish online
GitHub Pages is for static sites; it cannot run this Node backend. Use GitHub as source control and deploy the Node app to a Node-capable host such as Render:
1. Create a GitHub repository and upload the files from this root. Keep `.env` out of GitHub.
2. On Render, create a Web Service connected to the repository.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add provider keys as Render Environment secrets (not as source files).
6. Deploy and test `/api/status` and each provider from the site.
7. Add a custom domain only after HTTPS and privacy/policy details are configured.

## What is actually live in this starter
- Once deployed and keys are configured: text chat through the selected OpenAI, Anthropic or Gemini provider.
- AI-powered storyboard, writing, document text and audio brief generation use that same text-chat endpoint.
- Local: prompt builder, image prompt builder, thumbnail PNG export, social content planner/calendar, project drafts and JSON export.

## Not yet implemented
- Image generation API execution.
- Video generation/rendering.
- Voice synthesis, music generation or audio editing.
- OAuth and automatic posting to social networks.
- Real accounts, database, cloud project sync, billing, enforceable free-tier quotas, admin authentication, moderation queue and analytics integrations.

Do not advertise these as live until separately implemented and tested. Social posting requires official platform permissions and API review. A static UI page is not a secure admin console.

## Flat ZIP structure
The ZIP contains files only at its top level. No nested folders are included.
