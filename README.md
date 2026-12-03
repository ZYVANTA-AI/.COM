# Creo — Vercel Setup Guide (Aasan, Working Version)

Aapne already apni repository Vercel se connect kar rakhi hai — isliye ab bas
usi repository mein ye files sahi jagah daalni hain.

## File kahan jati hai

| ZIP mein naam | Repository mein kahan rakhni hai |
|---|---|
| `frontend-index.html` | `index.html` (root mein) |
| `frontend-styles.css` | `styles.css` (root mein) |
| `frontend-script.js` | `script.js` (root mein) |
| `frontend-logo.svg` | `assets/logo.svg` |
| `api-chat.js` | `api/chat.js` |
| `api-image.js` | `api/image.js` |
| `api-voice.js` | `api/voice.js` |

**Important:** `api` folder ka naam bilkul `api` hi hona chahiye (chhote letters mein) —
Vercel khud-ba-khud is folder ko dhoondta hai aur usko backend ki tarah chalata hai.

Sabse badi khushi wali baat: is setup mein **ek hi website** hai — frontend aur
backend dono ek hi jagah (Vercel) par deploy honge, isliye koi alag "backend URL"
paste karne ki zaroorat nahi.

---

## Step 1 — Purani files hata kar nayi daalein

1. Apni GitHub repository kholein (jo Vercel se connected hai)
2. Purani ZVENTA wali files (jo pehle thi) delete kar dein ya replace kar dein
3. Upar wali table ke hisaab se nayi files sahi naam aur path par daalein

---

## Step 2 — Gemini API key banayein (free, no card)

1. **aistudio.google.com** par jayein, Google account se sign in karein
2. "Get API key" → "Create API key"
3. Key copy kar ke rakh lein

## Step 3 — (Optional) ElevenLabs key — sirf Voice Studio ke liye

1. **elevenlabs.io** par free account banayein
2. "API Keys" section se key copy karein

---

## Step 4 — API keys ko Vercel mein daalein

1. Vercel dashboard mein apna project kholein
2. **Settings** → **Environment Variables**
3. Naye variables banayein:
   - Name: `GEMINI_API_KEY` → Value: (apni Gemini key)
   - Name: `ELEVENLABS_API_KEY` → Value: (apni ElevenLabs key, agar banayi hai)
4. **Save** karein

---

## Step 5 — Commit, push aur redeploy

1. Saari files apni repository mein commit kar ke push kar dein
2. Vercel khud-ba-khud naya deployment shuru kar dega (GitHub se connected hai isliye)
3. Agar automatic na ho to Vercel dashboard mein **"Redeploy"** button dabayein
   (environment variables add karne ke baad ek baar redeploy zaroor karein)

---

## Test kaise karein

1. Apni live Vercel website kholein
2. "AI Chat" section mein kuch likhein, "Send message" dabayein
3. Kuch second mein AI ka jawab aana chahiye
4. Same tareeqe se "Image Studio" aur "Voice Studio" bhi try karein

---

## Agar kaam na kare

- **"Server error"** aaye → Environment Variables sahi se daali gayi hain check karein, aur redeploy kiya hai ya nahi
- **Image na bane** → Gemini ka image model naam badal sakta hai; Google AI Studio docs mein latest naam check karein aur `api/image.js` mein update karein
- **Voice na bane** → ElevenLabs key sahi hai check karein; free tier ke limited minutes hote hain
- Vercel ke "Deployments" tab mein jaa kar dekh sakte hain ke deployment "Ready" (green) hai ya "Error" (red) — agar red hai to wahi par exact error dikhega

---

## Agla step

Jab ye basic version chal jaye, hum isme wapas **login aur daily-credits system**
add kar sakte hain (jo maine pehle banaya tha) — bas tab batana.
