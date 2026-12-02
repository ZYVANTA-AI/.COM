# Creo — Setup Guide (Aasan Steps)

Is ZIP mein koi folder nahi hai — sirf 8 files hain. Har file ke naam se pata
chal jata hai wo kahan jati hai:

| ZIP mein naam | GitHub par kahan rakhni hai (path) |
|---|---|
| `frontend-index.html` | `index.html` |
| `frontend-styles.css` | `styles.css` |
| `frontend-script.js` | `script.js` |
| `frontend-logo.svg` | `assets/logo.svg` |
| `backend-chat.js` | `functions/api/chat.js` |
| `backend-image.js` | `functions/api/image.js` |
| `backend-voice.js` | `functions/api/voice.js` |

Yaani jab aap GitHub par upload karenge, in files ka naam wapas chhota kar dein
(jaise `frontend-styles.css` ko `styles.css`) aur upar di gayi path ke hisaab
se sahi folder mein rakh dein. Ye isliye zaroori hai kyunke:
- Website files (`index.html`, `styles.css`, `script.js`, logo) ek repository mein jati hain
- Backend files (`chat.js`, `image.js`, `voice.js`) **doosri** repository mein, `functions/api/` ke andar jati hain — Cloudflare ko isi structure ki zaroorat hoti hai taake wo samajh sake ke ye API endpoints hain

---

## Step 1 — Gemini API key banayein (free, no card)

1. Browser mein jayein: **aistudio.google.com**
2. Apne Google account se sign in karein
3. Upar "Get API key" par click karein
4. "Create API key" dabayein — ek lambi si key mil jayegi
5. Us key ko kisi text file mein copy kar ke rakh lein (baad mein chahiye hogi)

---

## Step 2 — (Optional) ElevenLabs key banayein — sirf Voice Studio ke liye

1. **elevenlabs.io** par jayein aur free account banayein
2. Dashboard mein "Profile" ya "API Keys" section mein apni key milegi
3. Isko bhi copy kar ke rakh lein

> Agar Voice Studio abhi nahi chahiye, ye step skip kar sakte hain.

---

## Step 3 — Backend files ko nayi GitHub repository mein daalein

1. GitHub par ek **nayi repository** banayein — naam dein jaise `creo-backend`
2. Us repository ke andar ek folder banayein: `functions`
3. Uske andar ek aur folder banayein: `functions/api`
4. Teeno backend files (`backend-chat.js`, `backend-image.js`, `backend-voice.js`)
   ko upload karein `functions/api/` ke andar, aur naam se `backend-` hata dein
   (final naam: `chat.js`, `image.js`, `voice.js`)

---

## Step 4 — Cloudflare Pages par account banayein (free, no card)

1. **dash.cloudflare.com** par jayein aur free account banayein (sirf email chahiye)
2. Left menu mein **"Workers & Pages"** par click karein
3. **"Create application"** → **"Pages"** → **"Connect to Git"** choose karein
4. Apna GitHub account connect karein aur `creo-backend` repository select karein
5. Build settings mein kuch change karne ki zaroorat nahi — seedha **"Save and Deploy"** dabayein

Kuch second mein ek live URL mil jayega, jaisa:
`https://creo-backend.pages.dev`

**Ye URL copy kar lein — agle step mein chahiye hoga.**

---

## Step 5 — API keys ko Cloudflare mein safely daalein

1. Apne Cloudflare Pages project ke andar jayein
2. **"Settings"** → **"Environment variables"** par click karein
3. Do naye variables banayein:
   - Name: `GEMINI_API_KEY` → Value: (apni Gemini key paste karein)
   - Name: `ELEVENLABS_API_KEY` → Value: (apni ElevenLabs key paste karein, agar banayi hai)
4. **"Save"** dabayein, phir project ko dobara deploy karein (ek button hota hai "Retry deployment")

---

## Step 6 — Frontend ko backend se jodein

1. `frontend-script.js` file kholein (GitHub par rakhne se pehle, apne computer par)
2. Sabse upar ye line dhundein:
   ```js
   const BACKEND_URL = "PASTE_YOUR_BACKEND_URL_HERE";
   ```
3. Usko apne Cloudflare URL se replace karein:
   ```js
   const BACKEND_URL = "https://creo-backend.pages.dev";
   ```
4. File save karein, naam chhota kar dein: `script.js`

---

## Step 7 — Frontend files ko website wali repository mein daalein

1. Apni purani website repository kholein (jahan GitHub Pages already chal rahi hai)
2. Table ke hisaab se har file ka naam chhota kar ke sahi path par daal dein:
   - `frontend-index.html` → `index.html`
   - `frontend-styles.css` → `styles.css`
   - `frontend-script.js` → `script.js`
   - `frontend-logo.svg` → `assets/logo.svg`
3. Commit aur push kar dein
4. Kuch minute mein website live ho jayegi, aur ab AI Chat, Image Studio, Voice Studio sab kaam karenge

---

## Kuch cheezein yaad rakhein

- API key **kabhi bhi** `script.js` ya kisi frontend file mein mat daalein — hamesha Cloudflare ke Environment Variables mein hi rahe
- Agar koi tool "Could not reach the backend" bole, to check karein ke `BACKEND_URL` sahi hai aur Cloudflare deployment successful hui hai
- Gemini aur Cloudflare dono **free plan mein bina card ke** chalte hain
- ElevenLabs ka free plan limited minutes deta hai — agar zyada chahiye to unka paid plan dekhna hoga

---

Koi masla aaye to bas bata dena — step by step theek karte hain.
