
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updateApplicationStatus(
  formData: FormData
) {
  const applicationId = String(formData.get("application_id") || "");
  const status = String(formData.get("status") || "");
  const adminNotes = String(formData.get("admin_notes") || "").trim();

  if (!applicationId || !["approved", "rejected"].includes(status)) {
    throw new Error("Invalid application details.");
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/members/login");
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
    throw new Error("You are not authorised to perform this action.");
  }

  const { error } = await supabase
    .from("player_applications")
    .update({
      status,
      admin_notes: adminNotes || null,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId)
    .eq("status", "pending");

  if (error) {
    throw new Error(`Unable to update application: ${error.message}`);
  }

  revalidatePath("/members/dashboard/registrations");
  revalidatePath(`/members/dashboard/registrations/${applicationId}`);
}
