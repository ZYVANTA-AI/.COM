// ===================================
// CREO Backend — Voice Studio endpoint (Vercel format)
// This file goes in your repo's /api/voice.js
// Needs an ElevenLabs API key.
// ===================================

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: "No text provided." });
    }

    const apiKey = process.env.ELEVENLABS_API_KEY;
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
      return res.status(500).json({ error: errorText });
    }

    const audioBuffer = await elevenResponse.arrayBuffer();
    const base64Audio = Buffer.from(audioBuffer).toString("base64");

    return res.status(200).json({ audioUrl: `data:audio/mpeg;base64,${base64Audio}` });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
