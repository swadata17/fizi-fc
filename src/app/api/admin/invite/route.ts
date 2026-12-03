
import { createClient } from "@/lib/supabase/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // Verify signed-in administrator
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

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", user.id)
      .single();

    if (
      !profile ||
      profile.role !== "administrator" ||
      !profile.is_active
    ) {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Create server-only Supabase admin client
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

const origin =
  process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;

const redirectTo = `${origin}/auth/confirm?next=/members/set-password`;
    // =====================================================
    // WORKFLOW 1: APPROVED PLAYER REGISTRATION
    // =====================================================

    if (body.applicationId) {
      const applicationId = String(body.applicationId).trim();
      const team = String(body.team || "");

      if (!applicationId) {
        return NextResponse.json(
          { error: "Application ID is required." },
          { status: 400 }
        );
      }

      if (!["seniors", "reserves"].includes(team)) {
        return NextResponse.json(
          { error: "Choose Seniors or Reserves." },
          { status: 400 }
        );
      }

      const { data: application, error: applicationError } =
        await admin
          .from("player_applications")
          .select(
            "id, full_name, email, status, invitation_sent_at, invited_user_id"
          )
          .eq("id", applicationId)
          .single();

      if (applicationError || !application) {
        return NextResponse.json(
          { error: "Registration application not found." },
          { status: 404 }
        );
      }

      if (application.status !== "approved") {
        return NextResponse.json(
          { error: "Only approved applications can be processed." },
          { status: 400 }
        );
      }

      if (application.invited_user_id || application.invitation_sent_at) {
        return NextResponse.json(
          { error: "This application has already been processed." },
          { status: 409 }
        );
      }

      const email = application.email.trim().toLowerCase();

      // Find an existing Supabase account
      let existingUser = null;
      let page = 1;

      while (true) {
        const { data, error } = await admin.auth.admin.listUsers({
          page,
          perPage: 1000,
        });

        if (error) {
          return NextResponse.json(
            { error: "Unable to check existing member accounts." },
            { status: 500 }
          );
        }

        existingUser =
          data.users.find(
            (account) => account.email?.toLowerCase() === email
          ) || null;

        if (existingUser || data.users.length < 1000) break;
        page++;
      }

      // Existing account: link without sending another invitation
      if (existingUser) {
        if (!existingUser.email) {
          return NextResponse.json(
            { error: "The existing account has no email address." },
            { status: 400 }
          );
        }

        // Prevent changing an existing administrator, coach or committee account
        const { data: existingProfile } = await admin
          .from("profiles")
          .select("role")
          .eq("id", existingUser.id)
          .maybeSingle();

        if (existingProfile && existingProfile.role !== "player") {
          return NextResponse.json(
            {
              error:
                "This email belongs to an existing non-player account. Contact an administrator before linking it.",
            },
            { status: 409 }
          );
        }

        const { data: claimed, error: claimError } = await admin
          .from("player_applications")
          .update({
            invited_user_id: existingUser.id,
            updated_at: new Date().toISOString(),
          })
          .eq("id", applicationId)
          .eq("status", "approved")
          .is("invited_user_id", null)
          .is("invitation_sent_at", null)
          .select("id")
          .maybeSingle();

        if (claimError || !claimed) {
          return NextResponse.json(
            { error: "This application has already been processed." },
            { status: 409 }
          );
        }

        const { error: profileError } = await admin
          .from("profiles")
          .upsert({
            id: existingUser.id,
            full_name: application.full_name,
            email: existingUser.email,
            role: "player",
            team,
            is_active: true,
          });

        if (profileError) {
          await admin
            .from("player_applications")
            .update({ invited_user_id: null })
            .eq("id", applicationId)
            .eq("invited_user_id", existingUser.id);

          return NextResponse.json(
            { error: profileError.message },
            { status: 500 }
          );
        }

        return NextResponse.json({
          success: true,
          linked: true,
          message: `Existing account linked successfully. ${application.full_name} is assigned to ${team}. No new invitation was sent.`,
        });
      }

      // New account: send invitation
      const { data: invitation, error: inviteError } =
        await admin.auth.admin.inviteUserByEmail(email, {
          data: { full_name: application.full_name },
          redirectTo,
        });

      if (inviteError || !invitation.user) {
        return NextResponse.json(
          { error: inviteError?.message || "Unable to create invitation." },
          { status: 400 }
        );
      }

      const { error: profileError } = await admin
        .from("profiles")
        .upsert({
          id: invitation.user.id,
          full_name: application.full_name,
          email,
          role: "player",
          team,
          is_active: true,
        });

      if (profileError) {
        await admin.auth.admin.deleteUser(invitation.user.id);

        return NextResponse.json(
          { error: "Invitation setup failed. Please try again." },
          { status: 500 }
        );
      }

      const { data: updated, error: updateError } = await admin
        .from("player_applications")
        .update({
          invitation_sent_at: new Date().toISOString(),
          invited_user_id: invitation.user.id,
          updated_at: new Date().toISOString(),
        })
        .eq("id", applicationId)
        .eq("status", "approved")
        .is("invited_user_id", null)
        .is("invitation_sent_at", null)
        .select("id")
        .maybeSingle();

      if (updateError || !updated) {
        await admin.auth.admin.deleteUser(invitation.user.id);

        return NextResponse.json(
          {
            error:
              "Unable to record the invitation. Please contact an administrator.",
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        linked: false,
        message: `Invitation sent to ${email}.`,
      });
    }

    // =====================================================
    // WORKFLOW 2: MANUAL MEMBER INVITATION
    // =====================================================

    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const role = String(body.role || "");
    const team = String(body.team || "");

    const allowedRoles = [
      "player",
      "coach",
      "committee",
      "administrator",
    ];

    const allowedTeams = [
      "seniors",
      "reserves",
      "committee",
    ];

    if (!fullName || !email) {
      return NextResponse.json(
        { error: "Full name and email address are required." },
        { status: 400 }
      );
    }

    if (!allowedRoles.includes(role)) {
      return NextResponse.json(
        { error: "Invalid member role selected." },
        { status: 400 }
      );
    }

    if (!allowedTeams.includes(team)) {
      return NextResponse.json(
        { error: "Invalid team assignment selected." },
        { status: 400 }
      );
    }

    if (role === "player" && !["seniors", "reserves"].includes(team)) {
      return NextResponse.json(
        { error: "Players must be assigned to Seniors or Reserves." },
        { status: 400 }
      );
    }

    // Send invitation to the new member
    const { data: invitation, error: inviteError } =
      await admin.auth.admin.inviteUserByEmail(email, {
        data: { full_name: fullName },
        redirectTo,
      });

    if (inviteError || !invitation.user) {
      return NextResponse.json(
        {
          error:
            inviteError?.message ||
            "Unable to create member invitation.",
        },
        { status: 400 }
      );
    }

    // Create the member profile
    const { error: profileError } = await admin
      .from("profiles")
      .upsert({
        id: invitation.user.id,
        full_name: fullName,
        email,
        role,
        team,
        is_active: true,
      });

    if (profileError) {
      await admin.auth.admin.deleteUser(invitation.user.id);

      return NextResponse.json(
        { error: "Invitation setup failed. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      linked: false,
      message: `Invitation sent successfully to ${email}.`,
    });
  } catch (error) {
    console.error("MEMBER INVITATION ERROR:", error);

    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
