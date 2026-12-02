/* ===================================
   CREO — Frontend Logic
   This file talks to YOUR backend server.
   =================================== */

// STEP 1: After you deploy your backend (see README.md),
// paste its web address here. Example:
// const BACKEND_URL = "https://creo-backend.pages.dev";
const BACKEND_URL = "PASTE_YOUR_BACKEND_URL_HERE";

// Small helper to call our own backend safely
async function callBackend(path, body) {
  const response = await fetch(BACKEND_URL + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error("Server error: " + errorText);
  }

  return response.json();
}

// ---------- AI Chat ----------
async function sendChat() {
  const input = document.getElementById("chatInput").value.trim();
  const status = document.getElementById("chatStatus");
  const result = document.getElementById("chatResult");

  if (!input) {
    status.textContent = "Please type a message first.";
    status.className = "status-line status-error";
    return;
  }

  status.textContent = "Thinking...";
  status.className = "status-line status-loading";

  try {
    const data = await callBackend("/api/chat", { message: input });
    result.textContent = data.reply;
    status.textContent = "Done.";
    status.className = "status-line status-ok";
  } catch (err) {
    status.textContent = "Could not reach the backend. Check BACKEND_URL in script.js.";
    status.className = "status-line status-error";
    console.error(err);
  }
}

// ---------- Image Studio ----------
async function generateImage() {
  const prompt = document.getElementById("imagePrompt").value.trim();
  const status = document.getElementById("imageStatus");
  const result = document.getElementById("imageResult");

  if (!prompt) {
    status.textContent = "Please describe the image first.";
    status.className = "status-line status-error";
    return;
  }

  status.textContent = "Generating image...";
  status.className = "status-line status-loading";

  try {
    const data = await callBackend("/api/image", { prompt: prompt });
    result.innerHTML = `<img src="${data.imageUrl}" alt="Generated image" style="max-width:100%;border-radius:10px;">`;
    status.textContent = "Done.";
    status.className = "status-line status-ok";
  } catch (err) {
    status.textContent = "Could not reach the backend. Check BACKEND_URL in script.js.";
    status.className = "status-line status-error";
    console.error(err);
  }
}

// ---------- Voice Studio ----------
async function generateVoice() {
  const script = document.getElementById("voiceScript").value.trim();
  const status = document.getElementById("voiceStatus");
  const result = document.getElementById("voiceResult");

  if (!script) {
    status.textContent = "Please type a script first.";
    status.className = "status-line status-error";
    return;
  }

  status.textContent = "Generating voiceover...";
  status.className = "status-line status-loading";

  try {
    const data = await callBackend("/api/voice", { text: script });
    result.innerHTML = `<audio controls src="${data.audioUrl}" style="width:100%;"></audio>`;
    status.textContent = "Done.";
    status.className = "status-line status-ok";
  } catch (err) {
    status.textContent = "Could not reach the backend. Check BACKEND_URL in script.js.";
    status.className = "status-line status-error";
    console.error(err);
  }
}

// ---------- Writing Studio ----------
async function generateWriting() {
  const input = document.getElementById("writingInput").value.trim();
  const status = document.getElementById("writingStatus");
  const result = document.getElementById("writingResult");

  if (!input) {
    status.textContent = "Please type your instructions first.";
    status.className = "status-line status-error";
    return;
  }

  status.textContent = "Writing...";
  status.className = "status-line status-loading";

  try {
    const data = await callBackend("/api/chat", { message: "Writing task: " + input });
    result.textContent = data.reply;
    status.textContent = "Done.";
    status.className = "status-line status-ok";
  } catch (err) {
    status.textContent = "Could not reach the backend. Check BACKEND_URL in script.js.";
    status.className = "status-line status-error";
    console.error(err);
  }
}
