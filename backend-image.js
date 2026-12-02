// ===================================
// CREO Backend — Image Studio endpoint (with login + credits)
// ===================================

import { verifyGoogleToken, getOrCreateUser, deductCredit } from "../_shared/credits.js";

const IMAGE_COST = 3; // images cost more credits than a chat message

export async function onRequestPost(context) {
  try {
    const { idToken, prompt } = await context.request.json();

    if (!prompt) {
      return new Response(JSON.stringify({ error: "No prompt provided." }), {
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

    if (user.credits < IMAGE_COST) {
      return new Response(
        JSON.stringify({
          error: `Image generation needs ${IMAGE_COST} credits. You have ${user.credits} left today.`
        }),
        { status: 402, headers: { "Content-Type": "application/json" } }
      );
    }

    const apiKey = context.env.GEMINI_API_KEY;

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp-image-generation:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ["IMAGE"] }
        })
      }
    );

    const data = await geminiResponse.json();
    const base64Image = data?.candidates?.[0]?.content?.parts?.find(
      (p) => p.inlineData
    )?.inlineData?.data;

    if (!base64Image) {
      return new Response(
        JSON.stringify({ error: "No image returned. Check your API key and quota." }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    await deductCredit(db, googleUser.email, IMAGE_COST);

    return new Response(
      JSON.stringify({
        imageUrl: `data:image/png;base64,${base64Image}`,
        remainingCredits: user.credits - IMAGE_COST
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
