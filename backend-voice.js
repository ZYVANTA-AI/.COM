// ===================================
// CREO Backend — Voice Studio endpoint (with login + credits)
// ===================================

import { verifyGoogleToken, getOrCreateUser, deductCredit } from "../_shared/credits.js";

const VOICE_COST = 2;

export async function onRequestPost(context) {
  try {
    const { idToken, text } = await context.request.json();

    if (!text) {
      return new Response(JSON.stringify({ error: "No text provided." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const googleUser = await verifyGoogleToken(idToken);
    if (!googleUser) {
      return new Response(JSON.stringify({ error: "Please sign in first." }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }

    const db = context.env.DB;
    const user = await getOrCreateUser(db, googleUser.email);

    if (user.credits < VOICE_COST) {
      return new Response(
        JSON.stringify({
          error: `Voice generation needs ${VOICE_COST} credits. You have ${user.credits} left today.`
        }),
        { status: 402, headers: { "Content-Type": "application/json" } }
      );
    }

    const apiKey = context.env.ELEVENLABS_API_KEY;
    const voiceId = "21m00Tcm4TlvDq8ikWAM";

    const elevenResponse = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "xi-api-key": apiKey
        },
        body: JSON.stringify({ text, model_id: "eleven_monolingual_v1" })
      }
    );

    if (!elevenResponse.ok) {
      const errorText = await elevenResponse.text();
      return new Response(JSON.stringify({ error: errorText }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const audioBuffer = await elevenResponse.arrayBuffer();
    const base64Audio = btoa(
      new Uint8Array(audioBuffer).reduce((d, b) => d + String.fromCharCode(b), "")
    );

    await deductCredit(db, googleUser.email, VOICE_COST);

    return new Response(
      JSON.stringify({
        audioUrl: `data:audio/mpeg;base64,${base64Audio}`,
        remainingCredits: user.credits - VOICE_COST
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
