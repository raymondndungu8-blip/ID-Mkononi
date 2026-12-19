import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface MatchFaceRequest {
  selfieBase64: string;
  foundIdId: string;
  manualMatch?: Record<string, unknown>;
}

interface FaceMatchResult {
  match_confidence: number;
  match_level: "high" | "medium" | "low";
  reasoning: string;
  facial_similarities: string[];
  facial_differences: string[];
}

/**
 * Strips a data URL prefix (e.g. "data:image/jpeg;base64,") from a base64 string,
 * returning just the raw base64 payload. If no prefix is present, the input is returned unchanged.
 */
function stripDataUrlPrefix(base64: string): string {
  if (!base64) return base64;
  const prefixMatch = base64.match(/^data:image\/[^;]+;base64,/);
  if (prefixMatch) {
    return base64.slice(prefixMatch[0].length);
  }
  return base64;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: "GEMINI_API_KEY is not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return new Response(
        JSON.stringify({ error: "Required environment variables are not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { selfieBase64, foundIdId, manualMatch }: MatchFaceRequest = await req.json();

    // Strip data URL prefix if present (e.g. data:image/jpeg;base64,ABC...)
    const cleanSelfieBase64 = stripDataUrlPrefix(selfieBase64 || "");

    if (!cleanSelfieBase64 && !manualMatch) {
      return new Response(
        JSON.stringify({ error: "Selfie or manual match data is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!foundIdId) {
      return new Response(
        JSON.stringify({ error: "Found ID reference is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { data: foundId, error: fetchError } = await supabase
      .from("found_ids")
      .select("photo_front_url, photo_url, id_type, name_on_id")
      .eq("id", foundIdId)
      .maybeSingle();

    if (fetchError || !foundId) {
      return new Response(
        JSON.stringify({ error: "Found ID record not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const photoPath = foundId.photo_front_url || foundId.photo_url;
    if (!photoPath && !manualMatch) {
      return new Response(
        JSON.stringify({
          error: "No ID photo available for comparison",
          match_possible: false,
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // If manual match is provided, use it directly
    if (manualMatch) {
      const result = manualMatch as FaceMatchResult;

      // Store in face_matches table
      await supabase.from("face_matches").insert({
        found_id_id: foundIdId,
        selfie_url: "manual",
        match_confidence: result.match_confidence,
        match_level: result.match_level,
        reasoning: result.reasoning,
        facial_similarities: result.facial_similarities,
        facial_differences: result.facial_differences,
      });

      // Update found_ids with match result
      await supabase
        .from("found_ids")
        .update({
          face_match_confidence: result.match_confidence,
          face_match_result: result,
        })
        .eq("id", foundIdId);

      return new Response(
        JSON.stringify({
          success: true,
          result,
          manual: true,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Download the ID photo from Supabase storage
    const { data: photoData, error: downloadError } = await supabase.storage
      .from("id-photos")
      .download(photoPath);

    if (downloadError || !photoData) {
      return new Response(
        JSON.stringify({ error: "Unable to download ID photo" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Convert the photo to base64
    // Use a chunked loop instead of spreading the array to avoid stack overflow on large images
    const photoArrayBuffer = await photoData.arrayBuffer();
    const bytes = new Uint8Array(photoArrayBuffer);
    let binary = "";
    const CHUNK_SIZE = 8192;
    for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
      const chunk = bytes.subarray(i, i + CHUNK_SIZE);
      binary += String.fromCharCode(...chunk);
    }
    const photoBase64 = btoa(binary);

    // Build the face matching prompt for Gemini
    const matchPrompt = `You are an expert face matching system. Compare two images:
1. A selfie photo of a person
2. A photo from an ID document (${foundId.id_type || "ID"}, name: ${foundId.name_on_id || "unknown"})

Determine if the person in the selfie matches the person in the ID photo. Consider facial structure, skin tone, hair, and other distinguishing features. Account for differences in lighting, angle, image quality, and age between the two photos.

Return ONLY a JSON object with these fields:
- match_confidence: Integer 0-100 representing confidence that these are the same person
- match_level: "high" (80-100), "medium" (50-79), or "low" (0-49)
- reasoning: Brief explanation of your conclusion
- facial_similarities: Array of strings describing matching features
- facial_differences: Array of strings describing non-matching features

Be conservative - only give high confidence if you are genuinely confident. Do not hallucinate.`;

    // Call Gemini 1.5 Flash for face matching
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: matchPrompt },
                {
                  inlineData: {
                    mimeType: "image/jpeg",
                    data: cleanSelfieBase64,
                  },
                },
                {
                  inlineData: {
                    mimeType: "image/jpeg",
                    data: photoBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 1024,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error("Gemini API error:", errorText);
      return new Response(
        JSON.stringify({ error: "AI face matching failed", details: errorText }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const geminiData = await geminiResponse.json();
    const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return new Response(
        JSON.stringify({ error: "No response from AI model" }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse the JSON response from Gemini
    let matchResult: FaceMatchResult;
    try {
      matchResult = JSON.parse(rawText) as FaceMatchResult;
    } catch (parseError) {
      const jsonMatch = rawText.match(/```json\n([\s\S]*?)\n```/) || rawText.match(/```([\s\S]*?)```/);
      if (jsonMatch) {
        try {
          matchResult = JSON.parse(jsonMatch[1]) as FaceMatchResult;
        } catch {
          return new Response(
            JSON.stringify({ error: "Failed to parse AI response" }),
            { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      } else {
        return new Response(
          JSON.stringify({ error: "Failed to parse AI response" }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Store in face_matches table for audit history
    await supabase.from("face_matches").insert({
      found_id_id: foundIdId,
      selfie_url: "uploaded_selfie",
      match_confidence: matchResult.match_confidence,
      match_level: matchResult.match_level,
      reasoning: matchResult.reasoning,
      facial_similarities: matchResult.facial_similarities,
      facial_differences: matchResult.facial_differences,
    });

    // Update found_ids with match result
    await supabase
      .from("found_ids")
      .update({
        face_match_confidence: matchResult.match_confidence,
        face_match_result: matchResult,
      })
      .eq("id", foundIdId);

    return new Response(
      JSON.stringify({
        success: true,
        result: matchResult,
        mock: false,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("match-face error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
