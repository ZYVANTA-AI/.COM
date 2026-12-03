// ===================================
// CREO Backend — Image Studio endpoint (Vercel format)
// This file goes in your repo's /api/image.js
// ===================================

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "No prompt provided." });
    }

    const apiKey = process.env.GEMINI_API_KEY;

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
      return res.status(500).json({ error: "No image returned. Check your API key and quota." });
    }

    return res.status(200).json({ imageUrl: `data:image/png;base64,${base64Image}` });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
