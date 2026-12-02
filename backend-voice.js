// ===================================
// CREO Backend — Voice Studio endpoint
// Runs on Cloudflare Pages Functions.
// Needs an ElevenLabs API key (separate account).
// ===================================

export async function onRequestPost(context) {
  try {
    const { text } = await context.request.json();

    if (!text) {
      return new Response(JSON.stringify({ error: "No text provided." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const apiKey = context.env.ELEVENLABS_API_KEY;
    // A default ElevenLabs voice. You can change this to any voice ID
    // from your ElevenLabs account.
    const voiceId = "21m00Tcm4TlvDq8ikWAM";

    const elevenResponse = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "xi-api-key": apiKey
        },
        body: JSON.stringify({
          text: text,
          model_id: "eleven_monolingual_v1"
        })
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
      new Uint8Array(audioBuffer).reduce((data, byte) => data + String.fromCharCode(byte), "")
    );
    const audioUrl = `data:audio/mpeg;base64,${base64Audio}`;

    return new Response(JSON.stringify({ audioUrl }), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
