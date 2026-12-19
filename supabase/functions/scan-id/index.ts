import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ScanIdRequest {
  imageBase64: string;
  side: "front" | "back";
  foundIdId?: string;
  manualData?: Record<string, unknown>;
}

interface GeminiExtractedData {
  full_name?: string;
  id_number?: string;
  id_type?: string;
  date_of_birth?: string;
  gender?: string;
  nationality?: string;
  face_description?: string;
  has_photo?: boolean;
  district?: string;
  division?: string;
  location?: string;
  serial_number?: string;
  additional_info?: string;
  [key: string]: unknown;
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

    const { imageBase64, side, foundIdId, manualData }: ScanIdRequest = await req.json();

    // Strip data URL prefix if present (e.g. data:image/jpeg;base64,ABC...)
    const cleanImageBase64 = stripDataUrlPrefix(imageBase64 || "");

    if (!cleanImageBase64 && !manualData) {
      return new Response(
        JSON.stringify({ error: "No image or manual data provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!side || !["front", "back"].includes(side)) {
      return new Response(
        JSON.stringify({ error: "Invalid side. Must be 'front' or 'back'" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // If manual data is provided, use it directly (bypasses AI)
    if (manualData) {
      const extractedData = manualData as GeminiExtractedData;

      // Optionally persist to found_ids if foundIdId is provided
      if (foundIdId && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
        const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
        await supabase
          .from("found_ids")
          .update({
            ai_extracted_data: extractedData,
            ai_processing_status: "completed",
          })
          .eq("id", foundIdId);
      }

      return new Response(
        JSON.stringify({
          success: true,
          side,
          data: extractedData,
          manual: true,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Build the prompt based on which side of the ID we're scanning
    const systemPrompt = side === "front"
      ? `You are an expert ID document OCR engine. Extract all visible text and details from the front of this ID document. Return ONLY a JSON object with these fields (use null for missing fields):
- full_name: The full name on the ID
- id_number: The ID/document number
- id_type: Type of ID (National ID, Driver's License, Passport, etc.)
- date_of_birth: Date of birth if visible (YYYY-MM-DD)
- gender: Gender if visible
- nationality: Nationality if visible
- face_description: Brief description of the person's face in the photo (skin tone, hair, face shape, distinctive features)
- has_photo: Whether a photo of the person is visible on the ID

Be accurate and only extract what is clearly visible. Do not hallucinate.`
      : `You are an expert ID document OCR engine. Extract all visible text and details from the back of this ID document. Return ONLY a JSON object with these fields (use null for missing fields):
- district: District if visible
- division: Division if visible
- location: Location/address if visible
- serial_number: Serial number on the back if visible
- additional_info: Any other relevant information (expiry date, issuing authority, etc.)

Be accurate and only extract what is clearly visible. Do not hallucinate.`;

    // Call Gemini 1.5 Flash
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
                { text: systemPrompt },
                {
                  inlineData: {
                    mimeType: "image/jpeg",
                    data: cleanImageBase64,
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
        JSON.stringify({ error: "AI processing failed", details: errorText }),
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
    let extractedData: GeminiExtractedData;
    try {
      extractedData = JSON.parse(rawText) as GeminiExtractedData;
    } catch (parseError) {
      // Try to extract JSON from markdown code blocks if present
      const jsonMatch = rawText.match(/```json\n([\s\S]*?)\n```/) || rawText.match(/```([\s\S]*?)```/);
      if (jsonMatch) {
        try {
          extractedData = JSON.parse(jsonMatch[1]) as GeminiExtractedData;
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

    // Optionally persist to found_ids if foundIdId is provided
    if (foundIdId && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
      const { error: updateError } = await supabase
        .from("found_ids")
        .update({
          ai_extracted_data: extractedData,
          ai_processing_status: "completed",
        })
        .eq("id", foundIdId);

      if (updateError) {
        console.error("Supabase update error:", updateError);
        // Don't fail the request - we still return the extracted data
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        side,
        data: extractedData,
        mock: false,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("scan-id error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
