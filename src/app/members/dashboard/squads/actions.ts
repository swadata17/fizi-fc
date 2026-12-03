
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updatePlayer(formData: FormData): Promise<void> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be logged in.");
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
    throw new Error("Administrator access required.");
  }

  const playerId = String(formData.get("playerId") || "");
  const team = String(formData.get("team") || "");
  const isActiveValue = String(formData.get("isActive") || "");

  if (!playerId) {
    throw new Error("Player ID is missing.");
  }

  if (!["seniors", "reserves"].includes(team)) {
    throw new Error("Invalid squad selected.");
  }

  if (!["true", "false"].includes(isActiveValue)) {
    throw new Error("Invalid account status.");
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({
      team,
      is_active: isActiveValue === "true",
    })
    .eq("id", playerId)
    .eq("role", "player")
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Player not found or update not permitted.");
  }

  revalidatePath("/members/dashboard/squads");
}
