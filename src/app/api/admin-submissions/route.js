
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SECRET_KEY;

    // Check environment variables
    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Supabase URL or Secret Key is missing in Vercel Environment Variables.");
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch photo submissions
    const { data, error } = await supabase
      .from("photo_submissions")
      .select("id, photo_path, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }

    // Generate signed URLs for photos
    const submissions = await Promise.all(
      (data || []).map(async (item) => {
        const { data: imageData, error: imageError } = await supabase.storage
          .from("appreciation-photos")
          .createSignedUrl(item.photo_path, 60 * 60);

        if (imageError) {
          throw new Error(`Storage error: ${imageError.message}`);
        }

        return {
          id: item.id,
          photo_path: item.photo_path,
          created_at: item.created_at,
          image_url: imageData.signedUrl,
        };
      })
    );

    return NextResponse.json({
      success: true,
      submissions,
    });

  } catch (error) {
    console.error("Admin fetch photos error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Unable to load photos.",
      },
      { status: 500 }
    );
  }
}
