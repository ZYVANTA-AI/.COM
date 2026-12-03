/* ===================================
   CREO — Frontend Logic
   Talks to YOUR backend server + handles Google Sign-In.
   =================================== */

// STEP 1: Paste your backend's address here (see README.md).
const BACKEND_URL = "https://frontend-index-chi.vercel.app";

// Holds the signed-in user's Google ID token once they log in.
let currentIdToken = null;

// Called automatically by the Google Sign-In button.
async function handleGoogleLogin(response) {
  currentIdToken = response.credential;

  try {
    const data = await callBackend("/api/me", { idToken: currentIdToken });

    document.getElementById("signInButton").style.display = "none";

    const userChip = document.getElementById("userChip");
    userChip.style.display = "flex";
    document.getElementById("userPicture").src = data.picture;
    document.getElementById("userName").textContent = data.name || data.email;

    const badge = document.getElementById("creditsBadge");
    badge.style.display = "inline-block";
    badge.textContent = data.credits + " credits";
  } catch (err) {
    alert("Login worked, but the backend could not be reached. Check BACKEND_URL in script.js.");
    console.error(err);
  }
}

function updateCreditsBadge(remaining) {
  const badge = document.getElementById("creditsBadge");
  if (typeof remaining === "number") {
    badge.textContent = remaining + " credits";
  }
}

function requireLogin(statusEl) {
  if (!currentIdToken) {
    statusEl.textContent = "Please sign in first (top-right button).";
    statusEl.className = "status-line status-error";
    return false;
  }
  return true;
}

// Small helper to call our own backend safely
async function callBackend(path, body) {
  const response = await fetch(BACKEND_URL + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Server error.");
  }

  return response.json();
}

// ---------- AI Chat ----------
async function sendChat() {
  const input = document.getElementById("chatInput").value.trim();
  const status = document.getElementById("chatStatus");
  const result = document.getElementById("chatResult");

  if (!requireLogin(status)) return;
  if (!input) {
    status.textContent = "Please type a message first.";
    status.className = "status-line status-error";
    return;
  }

  status.textContent = "Thinking...";
  status.className = "status-line status-loading";

  try {
    const data = await callBackend("/api/chat", { idToken: currentIdToken, message: input });
    result.textContent = data.reply;
    updateCreditsBadge(data.remainingCredits);
    status.textContent = "Done.";
    status.className = "status-line status-ok";
  } catch (err) {
    status.textContent = err.message;
    status.className = "status-line status-error";
  }
}

// ---------- Image Studio ----------
async function generateImage() {
  const prompt = document.getElementById("imagePrompt").value.trim();
  const status = document.getElementById("imageStatus");
  const result = document.getElementById("imageResult");

  if (!requireLogin(status)) return;
  if (!prompt) {
    status.textContent = "Please describe the image first.";
    status.className = "status-line status-error";
    return;
  }

  status.textContent = "Generating image...";
  status.className = "status-line status-loading";

  try {
    const data = await callBackend("/api/image", { idToken: currentIdToken, prompt });
    result.innerHTML = `<img src="${data.imageUrl}" alt="Generated image" style="max-width:100%;border-radius:10px;">`;
    updateCreditsBadge(data.remainingCredits);
    status.textContent = "Done.";
    status.className = "status-line status-ok";
  } catch (err) {
    status.textContent = err.message;
    status.className = "status-line status-error";
  }
}

// ---------- Voice Studio ----------
async function generateVoice() {
  const script = document.getElementById("voiceScript").value.trim();
  const status = document.getElementById("voiceStatus");
  const result = document.getElementById("voiceResult");

  if (!requireLogin(status)) return;
  if (!script) {
    status.textContent = "Please type a script first.";
    status.className = "status-line status-error";
    return;
  }

  status.textContent = "Generating voiceover...";
  status.className = "status-line status-loading";

  try {
    const data = await callBackend("/api/voice", { idToken: currentIdToken, text: script });
    result.innerHTML = `<audio controls src="${data.audioUrl}" style="width:100%;"></audio>`;
    updateCreditsBadge(data.remainingCredits);
    status.textContent = "Done.";
    status.className = "status-line status-ok";
  } catch (err) {
    status.textContent = err.message;
    status.className = "status-line status-error";
  }
}

// ---------- Writing Studio ----------
async function generateWriting() {
  const input = document.getElementById("writingInput").value.trim();
  const status = document.getElementById("writingStatus");
  const result = document.getElementById("writingResult");

  if (!requireLogin(status)) return;
  if (!input) {
    status.textContent = "Please type your instructions first.";
    status.className = "status-line status-error";
    return;
  }

  status.textContent = "Writing...";
  status.className = "status-line status-loading";

  try {
    const data = await callBackend("/api/chat", { idToken: currentIdToken, message: "Writing task: " + input });
    result.textContent = data.reply;
    updateCreditsBadge(data.remainingCredits);
    status.textContent = "Done.";
    status.className = "status-line status-ok";
  } catch (err) {
    status.textContent = err.message;
    status.className = "status-line status-error";
  }
}
