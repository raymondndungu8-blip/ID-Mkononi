import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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
    const { imageBase64, side, manualData } = await req.json();

    if (!imageBase64 && !manualData) {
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
      return new Response(
        JSON.stringify({ 
          success: true, 
          side, 
          data: manualData,
          manual: true 
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Mock AI response - returns structured placeholder data
    // In production, this would be replaced with actual OCR/AI processing
    const mockData = side === "front" 
      ? {
          full_name: "John Doe",
          id_number: "12345678",
          id_type: "National ID",
          date_of_birth: "1990-01-01",
          gender: "M",
          face_description: "Person with medium skin tone, dark hair, oval face shape",
          has_photo: true
        }
      : {
          district: "Nairobi",
          division: "Westlands",
          location: "Westlands",
          serial_number: "SN123456",
          additional_info: "Valid until 2030-01-01"
        };

    return new Response(
      JSON.stringify({ 
        success: true, 
        side, 
        data: mockData,
        mock: true,
        note: "Using mock data. Replace with actual OCR/AI in production."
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