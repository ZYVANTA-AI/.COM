// ===================================
// CREO Backend — Image Studio endpoint
// Runs on Cloudflare Pages Functions.
// ===================================

export async function onRequestPost(context) {
  try {
    const { prompt } = await context.request.json();

    if (!prompt) {
      return new Response(JSON.stringify({ error: "No prompt provided." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const apiKey = context.env.GEMINI_API_KEY;

    // Gemini's image-capable model. If Google renames the model,
    // update the name below to match their current docs.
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

    const imageUrl = `data:image/png;base64,${base64Image}`;

    return new Response(JSON.stringify({ imageUrl }), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
