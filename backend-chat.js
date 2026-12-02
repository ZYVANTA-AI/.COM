// ===================================
// CREO Backend — AI Chat endpoint (with login + credits)
// ===================================

import { verifyGoogleToken, getOrCreateUser, deductCredit } from "../_shared/credits.js";

export async function onRequestPost(context) {
  try {
    const { idToken, message } = await context.request.json();

    if (!message) {
      return new Response(JSON.stringify({ error: "No message provided." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    // ---- Check login ----
    const googleUser = await verifyGoogleToken(idToken);
    if (!googleUser) {
      return new Response(JSON.stringify({ error: "Please sign in first." }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }

    // ---- Check / update credits ----
    const db = context.env.DB;
    const user = await getOrCreateUser(db, googleUser.email);

    if (user.credits <= 0) {
      return new Response(
        JSON.stringify({ error: "No credits left today. Come back tomorrow for more." }),
        { status: 402, headers: { "Content-Type": "application/json" } }
      );
    }

    // ---- Call Gemini ----
    const apiKey = context.env.GEMINI_API_KEY;

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: message }] }]
        })
      }
    );

    const data = await geminiResponse.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, no response was returned. Check your API key and quota.";

    // ---- Spend 1 credit ----
    await deductCredit(db, googleUser.email, 1);

    return new Response(
      JSON.stringify({ reply, remainingCredits: user.credits - 1 }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
