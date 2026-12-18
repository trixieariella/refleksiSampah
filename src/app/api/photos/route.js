
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Supabase environment variables are missing.");
    }

    const supabase = createClient(
      supabaseUrl,
      supabaseKey
    );

    // Fetch all photo submissions
    const { data, error } = await supabase
      .from("photo_submissions")
      .select("id, photo_path, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }

    // Generate public image URLs
    const photos = (data || [])
      .filter((item) => typeof item.photo_path === "string" && item.photo_path.trim().length > 0)
      .map((item) => {
        const { data: imageData } = supabase.storage
          .from("appreciation-photos")
          .getPublicUrl(item.photo_path);

        return {
          id: item.id,
          image_url: imageData.publicUrl,
          created_at: item.created_at,
        };
      });

    return NextResponse.json(
      {
        success: true,
        photos,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );

  } catch (error) {
    console.error("Fetch photos error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Unable to load photos.",
      },
      { status: 500 }
    );
  }
}
