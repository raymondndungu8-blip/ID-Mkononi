import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { selfieBase64, foundIdId, manualMatch } = await req.json();

    if (!selfieBase64 && !manualMatch) {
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

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Required environment variables are not configured");
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { data: foundId, error: fetchError } = await supabase
      .from("found_ids")
      .select("photo_front_url, photo_url, ai_extracted_data")
      .eq("id", foundIdId)
      .maybeSingle();

    if (fetchError || !foundId) {
      return new Response(
        JSON.stringify({ error: "Found ID record not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const photoPath = foundId.photo_front_url || foundId.photo_url;
    if (!photoPath) {
      return new Response(
        JSON.stringify({ 
          error: "No ID photo available for comparison",
          match_possible: false 
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // If manual match is provided, use it directly
    if (manualMatch) {
      return new Response(
        JSON.stringify({ 
          success: true, 
          result: manualMatch,
          manual: true 
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Mock face matching - in production, replace with actual face recognition
    const mockMatchResult = {
      match_confidence: 75,
      match_level: "medium",
      reasoning: "Mock comparison - facial features show moderate similarity. Replace with actual face recognition in production.",
      facial_similarities: ["Similar face shape", "Comparable skin tone"],
      facial_differences: ["Different hair style", "Lighting differences"]
    };

    return new Response(
      JSON.stringify({ 
        success: true, 
        result: mockMatchResult,
        mock: true,
        note: "Using mock face matching. Replace with actual face recognition in production."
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