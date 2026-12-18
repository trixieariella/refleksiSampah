
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Supabase environment variables are missing.");
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data, error } = await supabase
      .from("photo_submissions")
      .select("id, photo_path, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }

    const submissions = (data || []).map((item) => {
      const { data: imageData } = supabase.storage
        .from("appreciation-photos")
        .getPublicUrl(item.photo_path);

      return {
        id: item.id,
        photo_path: item.photo_path,
        created_at: item.created_at,
        image_url: imageData.publicUrl,
      };
    });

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
