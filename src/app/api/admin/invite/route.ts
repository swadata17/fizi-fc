
import { createClient } from "@/lib/supabase/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // Verify the signed-in user
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "You must be signed in." },
        { status: 401 }
      );
    }

    // Confirm the user is an active administrator
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", user.id)
      .single();

    if (
      profileError ||
      !profile ||
      profile.role !== "administrator" ||
      !profile.is_active
    ) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    // Read and validate invitation details
    const body = await request.json();

    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const role = body.role;
    const team = body.team || null;

    const allowedRoles = [
      "administrator",
      "committee",
      "coach",
      "player",
    ];

    const allowedTeams = ["seniors", "reserves", "committee"];

    if (!fullName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid name and email address." },
        { status: 400 }
      );
    }

    if (!allowedRoles.includes(role)) {
      return NextResponse.json(
        { error: "Invalid member role." },
        { status: 400 }
      );
    }

    if (team !== null && !allowedTeams.includes(team)) {
      return NextResponse.json(
        { error: "Invalid team assignment." },
        { status: 400 }
      );
    }

    if (role === "player" && !team) {
      return NextResponse.json(
        { error: "Players must be assigned to Seniors or Reserves." },
        { status: 400 }
      );
    }

    // Create the server-only Supabase Admin client
    const admin = createSupabaseAdmin(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Send the invitation
    const { data, error: inviteError } =
      await admin.auth.admin.inviteUserByEmail(email, {
        data: {
          full_name: fullName,
        },
        redirectTo: `${new URL(request.url).origin}/auth/confirm?next=/members/set-password`,
      });

    if (inviteError) {
      return NextResponse.json(
        { error: inviteError.message },
        { status: 400 }
      );
    }

    // Update the automatically created member profile
    const { error: updateError } = await admin
      .from("profiles")
      .update({
        full_name: fullName,
        role,
        team,
        is_active: true,
      })
      .eq("id", data.user.id);

    if (updateError) {
      // Prevent an invited account from remaining active if setup fails
      await admin.auth.admin.deleteUser(data.user.id);

      return NextResponse.json(
        { error: "Invitation setup failed. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Invitation sent to ${email}.`,
    });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
