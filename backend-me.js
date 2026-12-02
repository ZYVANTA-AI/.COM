// ===================================
// CREO Backend — "Who am I / how many credits" endpoint
// Frontend calls this right after Google login.
// ===================================

import { verifyGoogleToken, getOrCreateUser } from "../_shared/credits.js";

export async function onRequestPost(context) {
  try {
    const { idToken } = await context.request.json();

    const googleUser = await verifyGoogleToken(idToken);
    if (!googleUser) {
      return new Response(JSON.stringify({ error: "Invalid login." }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }

    const user = await getOrCreateUser(context.env.DB, googleUser.email);

    return new Response(
      JSON.stringify({
        email: user.email,
        credits: user.credits,
        name: googleUser.name || "",
        picture: googleUser.picture || ""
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
