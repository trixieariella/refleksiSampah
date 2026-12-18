import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";



export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SECRET_KEY
    );

    const { data, error } = await supabase
      .from("photo_submissions")
      .select("id, photo_path, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const submissions = await Promise.all(
      (data || []).map(async (item) => {
        const { data: imageData, error: imageError } = await supabase.storage
          .from("appreciation-photos")
          .createSignedUrl(item.photo_path, 60 * 60);

        if (imageError) throw imageError;

        return {
          id: item.id,
          photo_path: item.photo_path,
          created_at: item.created_at,
          image_url: imageData.signedUrl,
        };
      })
    );

    return NextResponse.json({ success: true, submissions });
  } catch (error) {
    console.error("Admin fetch photos error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load photos." },
      { status: 500 }
    );
  }
}
