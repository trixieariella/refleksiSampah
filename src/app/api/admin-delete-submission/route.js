import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function DELETE(request) {
  try {
    const { id } = await request.json();

    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { success: false, message: "A valid photo ID is required." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { success: false, message: "Supabase server key is missing. Deletion is unavailable." },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: photo, error: findError } = await supabase
      .from("photo_submissions")
      .select("id, photo_path")
      .eq("id", id)
      .maybeSingle();

    if (findError) throw findError;
    if (!photo) {
      return NextResponse.json(
        { success: false, message: "Photo not found." },
        { status: 404 }
      );
    }

    const { error: deleteRecordError } = await supabase
      .from("photo_submissions")
      .delete()
      .eq("id", id);

    if (deleteRecordError) throw deleteRecordError;

    if (photo.photo_path) {
      const { error: deleteFileError } = await supabase.storage
        .from("appreciation-photos")
        .remove([photo.photo_path]);

      if (deleteFileError) {
        console.error("Photo record deleted, but storage cleanup failed:", deleteFileError);
        return NextResponse.json({
          success: true,
          message: "Photo record deleted. The stored file may need manual cleanup.",
        });
      }
    }

    return NextResponse.json({ success: true, message: "Photo deleted successfully." });
  } catch (error) {
    console.error("Delete photo error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to delete photo." },
      { status: 500 }
    );
  }
}
