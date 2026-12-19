
import { createClient } from "@/lib/supabase/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "You must be signed in." },
        { status: 401 }
      );
    }

    const { data: adminProfile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", user.id)
      .single();

    if (
      !adminProfile ||
      adminProfile.role !== "administrator" ||
      !adminProfile.is_active
    ) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const memberId = String(body.memberId || "").trim();

    if (!memberId) {
      return NextResponse.json(
        { error: "Member ID is required." },
        { status: 400 }
      );
    }

    if (memberId === user.id) {
      return NextResponse.json(
        { error: "You cannot delete your own administrator account." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !secretKey) {
      return NextResponse.json(
        { error: "Server configuration is incomplete." },
        { status: 500 }
      );
    }

    const admin = createSupabaseAdmin(supabaseUrl, secretKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { data: target, error: targetError } = await admin
      .from("profiles")
      .select("id, role, full_name, email")
      .eq("id", memberId)
      .maybeSingle();

    if (targetError || !target) {
      return NextResponse.json(
        { error: "Member profile not found." },
        { status: 404 }
      );
    }

    if (target.role === "administrator") {
      const { count, error: countError } = await admin
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "administrator")
        .eq("is_active", true);

      if (countError) {
        return NextResponse.json(
          { error: "Unable to verify administrator accounts." },
          { status: 500 }
        );
      }

      if ((count ?? 0) <= 1) {
        return NextResponse.json(
          { error: "You cannot delete the last active administrator." },
          { status: 400 }
        );
      }
    }

    // Clear references before deleting the authentication account.
    const { error: invitedError } = await admin
      .from("player_applications")
      .update({ invited_user_id: null })
      .eq("invited_user_id", memberId);

    if (invitedError) {
      return NextResponse.json(
        { error: "Unable to clear application account references." },
        { status: 500 }
      );
    }

    const { error: reviewerError } = await admin
      .from("player_applications")
      .update({ reviewed_by: null })
      .eq("reviewed_by", memberId);

    if (reviewerError) {
      return NextResponse.json(
        { error: "Unable to clear application reviewer references." },
        { status: 500 }
      );
    }

    const { error: authDeleteError } =
      await admin.auth.admin.deleteUser(memberId);

    if (authDeleteError) {
      return NextResponse.json(
        { error: "Unable to delete authentication account: " + authDeleteError.message },
        { status: 500 }
      );
    }

    const { error: profileDeleteError } = await admin
      .from("profiles")
      .delete()
      .eq("id", memberId);

    if (profileDeleteError) {
      return NextResponse.json(
        { error: "Authentication account deleted, but profile removal failed. Contact an administrator." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `${target.full_name || target.email} was permanently deleted.`,
    });
  } catch (error) {
    console.error("DELETE MEMBER ERROR:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
