
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

async function fetchPhotoSubmissions(supabaseUrl, supabaseKey) {
  const supabase = createClient(supabaseUrl, supabaseKey);

  const { data, error } = await supabase
    .from("photo_submissions")
    .select("id, photo_path, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Database error: ${error.message}`);
  }

  return (data || [])
    .filter((item) => typeof item.photo_path === "string" && item.photo_path.trim().length > 0)
    .map((item) => {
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
}

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;
    const publicKey =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || (!secretKey && !publicKey)) {
      throw new Error("Supabase environment variables are missing.");
    }

    let submissions;
    if (secretKey) {
      try {
        submissions = await fetchPhotoSubmissions(supabaseUrl, secretKey);
      } catch (secretErr) {
        if (!publicKey || publicKey === secretKey) {
          throw secretErr;
        }
        console.warn("Admin submissions secret key query failed, retrying with public key:", secretErr);
        submissions = await fetchPhotoSubmissions(supabaseUrl, publicKey);
      }
    } else {
      submissions = await fetchPhotoSubmissions(supabaseUrl, publicKey);
    }

    return NextResponse.json(
      {
        success: true,
        submissions,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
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
