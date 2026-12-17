// Română B2 — secure ElevenLabs proxy.
// Deploy as Supabase Edge Function: romana-tts.
// Keep ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in Supabase Function Secrets only.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  const apiKey = Deno.env.get("ELEVENLABS_API_KEY");
  const voiceId = Deno.env.get("ELEVENLABS_VOICE_ID");
  if (!apiKey || !voiceId) {
    return Response.json({ error: "TTS_NOT_CONFIGURED" }, { status: 503, headers: corsHeaders });
  }

  let payload: { text?: unknown };
  try { payload = await req.json(); }
  catch { return Response.json({ error: "INVALID_JSON" }, { status: 400, headers: corsHeaders }); }

  const text = typeof payload.text === "string" ? payload.text.trim() : "";
  if (!text || text.length > 1200) {
    return Response.json({ error: "TEXT_MUST_BE_1_TO_1200_CHARACTERS" }, { status: 400, headers: corsHeaders });
  }

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json", "Accept": "audio/mpeg" },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.36,
          similarity_boost: 0.78,
          style: 0.32,
          use_speaker_boost: true,
          speed: 0.88
        }
      })
    }
  );

  if (!response.ok) {
    const detail = await response.text();
    return Response.json({ error: "ELEVENLABS_ERROR", detail: detail.slice(0, 500) }, { status: 502, headers: corsHeaders });
  }

  return new Response(response.body, {
    status: 200,
    headers: {
      ...corsHeaders,
      "Content-Type": "audio/mpeg",
      "Cache-Control": "private, no-store",
    }
  });
});
