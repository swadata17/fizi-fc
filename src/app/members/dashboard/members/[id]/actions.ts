
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateMemberAccount(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("You must be logged in.");
  }

  const { data: adminProfile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .single();

  if (
    adminProfile?.role !== "administrator" ||
    adminProfile.is_active !== true
  ) {
    throw new Error("Administrator access required.");
  }

  const memberId = String(formData.get("memberId") || "");
  const role = String(formData.get("role") || "");
  const team = String(formData.get("team") || "");
  const isActive = String(formData.get("isActive") || "");

  const allowedRoles = [
    "player",
    "coach",
    "committee",
    "administrator",
  ];

  if (!memberId) {
    throw new Error("Member ID is required.");
  }

  if (!allowedRoles.includes(role)) {
    throw new Error("Invalid member role.");
  }

  if (!["seniors", "reserves", "committee"].includes(team)) {
    throw new Error("Invalid team assignment.");
  }

  if (!["true", "false"].includes(isActive)) {
    throw new Error("Invalid account status.");
  }

  // Players must belong to Seniors or Reserves.
  if (role === "player" && !["seniors", "reserves"].includes(team)) {
    throw new Error("Players must be assigned to Seniors or Reserves.");
  }

  // Prevent administrators from locking themselves out.
  if (memberId === user.id) {
    if (role !== "administrator" || isActive !== "true") {
      throw new Error(
        "You cannot remove your own administrator role or deactivate your own account."
      );
    }
  }

  const { error: updateError } = await supabase
    .from("profiles")
    .update({
      role,
      team,
      is_active: isActive === "true",
    })
    .eq("id", memberId);

  if (updateError) {
    throw new Error(updateError.message);
  }

  revalidatePath("/members/dashboard/members");
  revalidatePath(`/members/dashboard/members/${memberId}`);
  revalidatePath("/members/dashboard/squads");
}
