# Creo — Full Setup Guide (Login + Credits)

Is ZIP mein koi folder nahi hai — sirf files hain. Naam se pata chal jata hai
har file GitHub par kahan jati hai:

| ZIP mein naam | GitHub par kahan rakhni hai |
|---|---|
| `frontend-index.html` | `index.html` |
| `frontend-styles.css` | `styles.css` |
| `frontend-script.js` | `script.js` |
| `frontend-logo.svg` | `assets/logo.svg` |
| `backend-credits.js` | `functions/_shared/credits.js` |
| `backend-chat.js` | `functions/api/chat.js` |
| `backend-image.js` | `functions/api/image.js` |
| `backend-voice.js` | `functions/api/voice.js` |
| `backend-me.js` | `functions/api/me.js` |
| `backend-schema.sql` | (koi folder nahi — ye seedha command se run hoti hai, Step 6 dekhein) |

Website repo mein `frontend-` wali files jati hain. Backend repo mein baaki sab.

---

## Kya naya hai is version mein

- **Google Sign-In** — har user ko login karna hoga
- **Credits system** — naya user → 150 credits, roz 50 fresh credits
- **Plans aur Policies** sections website mein add ho gaye hain
- AI Chat = 1 credit, Voice = 2 credits, Image = 3 credits (chahen to in numbers ko backend files mein badal sakte hain)

**Zaroori baat:** Claude aur OpenAI ki apni API ko card/billing chahiye hoti hai
(ye unki policy hai, hamari nahi). Is setup mein sirf **Gemini** use ho raha hai
taake sab kuch 100% free rahe.

---

## Step 1 — Gemini API key banayein (free, no card)

1. **aistudio.google.com** par jayein, Google account se sign in karein
2. "Get API key" → "Create API key"
3. Key copy kar ke rakh lein

## Step 2 — (Optional) ElevenLabs key — sirf Voice Studio ke liye

1. **elevenlabs.io** par free account banayein
2. "API Keys" section se key copy karein

---

## Step 3 — Google Sign-In button ke liye Client ID banayein (free, no card)

1. **console.cloud.google.com** par jayein, Google account se sign in karein
2. Upar "Select a project" → "New Project" → koi bhi naam dein (jaise "Creo") → Create
3. Left menu mein **"APIs & Services"** → **"Credentials"** par jayein
4. **"Create Credentials"** → **"OAuth client ID"** choose karein
5. Agar pehli baar hai to "Configure consent screen" mangega:
   - User type: **External** choose karein
   - App name: `Creo`, apna email daal dein, Save karte jayein
6. Wapas Credentials par aa kar **OAuth client ID** banayein:
   - Application type: **Web application**
   - "Authorized JavaScript origins" mein apni website ka link daalein
     (jaise `https://aapka-username.github.io`)
7. **Client ID** mil jayega (ek lambi si string, `.apps.googleusercontent.com` par khatam hoti hai) — copy kar lein

---

## Step 4 — Backend files ko nayi GitHub repository mein daalein

1. GitHub par nayi repository banayein, naam `creo-backend`
2. Table ke hisaab se files ko sahi folder structure mein daalein:
   - `functions/api/chat.js`
   - `functions/api/image.js`
   - `functions/api/voice.js`
   - `functions/api/me.js`
   - `functions/_shared/credits.js`

---

## Step 5 — Cloudflare Pages par deploy karein (free, no card)

1. **dash.cloudflare.com** par free account banayein
2. **"Workers & Pages"** → **"Create application"** → **"Pages"** → **"Connect to Git"**
3. `creo-backend` repository select karein → **"Save and Deploy"**
4. Live URL mil jayega, jaisa `https://creo-backend.pages.dev` — isse copy kar lein

---

## Step 6 — Database banayein (Cloudflare D1, free, no card)

1. Cloudflare dashboard mein **"Workers & Pages"** → left menu mein **"D1 SQL Database"**
2. **"Create database"** → naam dein `creo-db` → Create
3. Database khulne ke baad, **"Console"** tab mein jayein
4. `backend-schema.sql` file ka poora content copy karein aur console mein paste kar ke run karein — ye `users` table bana degi
5. Ab apne Pages project (`creo-backend`) mein jayein → **Settings** → **Functions** → **D1 database bindings**
6. **"Add binding"** dabayein:
   - Variable name: `DB` (bilkul yehi likhein, chhota-bada letter match hona chahiye)
   - D1 database: `creo-db` select karein
7. Save karein aur project ko dobara deploy karein ("Retry deployment")

---

## Step 7 — API keys ko Environment Variables mein daalein

1. Usi Pages project mein: **Settings** → **Environment variables**
2. Naye variables banayein:
   - `GEMINI_API_KEY` → apni Gemini key
   - `ELEVENLABS_API_KEY` → apni ElevenLabs key (agar banayi hai)
3. Save karein, phir dobara deploy karein

---

## Step 8 — Frontend files mein apni details daalein

1. `frontend-script.js` kholein, sabse upar:
   ```js
   const BACKEND_URL = "PASTE_YOUR_BACKEND_URL_HERE";
   ```
   isko apne Cloudflare URL se badlein, jaise:
   ```js
   const BACKEND_URL = "https://creo-backend.pages.dev";
   ```
2. `frontend-index.html` kholein, ye line dhundein:
   ```html
   data-client_id="PASTE_YOUR_GOOGLE_CLIENT_ID_HERE"
   ```
   isko apne Step 3 wale Client ID se badlein
3. Dono files save karein, naam chhota kar dein (`script.js`, `index.html`)

---

## Step 9 — Frontend ko website repository mein daalein

1. Apni asal website repository kholein (jahan GitHub Pages chal rahi hai)
2. Files ko sahi naam aur path par daalein (table upar dekhein)
3. Commit aur push kar dein — kuch minute mein live ho jayega

---

## Test kaise karein

1. Website kholein, top-right "Sign in with Google" button dabayein
2. Login hote hi credits badge dikhega (pehli baar = 150 credits)
3. AI Chat mein kuch likh kar "Send message" dabayein — jawab aana chahiye aur credits kam honi chahiye
4. Agle din dobara aayenge to credits automatically 50 ho jayengi

---

## Agar kuch kaam na kare

- **"Please sign in first"** aata rahe → Client ID ya Authorized origin galat ho sakta hai (Step 3 dobara check karein)
- **"No credits left"** → ye theek kaam kar raha hai, matlab system sahi chal raha hai — agle din dobara try karein ya numbers khud badal lein
- **Backend se jawab na aaye** → BACKEND_URL sahi hai check karein, aur Cloudflare Pages ka deployment "Success" dikhana chahiye
- **Database error** → D1 binding ka naam bilkul `DB` hona chahiye, aur schema run hui honi chahiye (Step 6.4)
