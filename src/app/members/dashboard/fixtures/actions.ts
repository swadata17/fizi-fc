
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function addFixture(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be logged in.");
  }

  // Verify administrator permissions
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .single();

  if (
    profile?.role !== "administrator" ||
    profile.is_active !== true
  ) {
    throw new Error("Administrator access required.");
  }

  const team = String(formData.get("team") || "");
  const opponent = String(formData.get("opponent") || "").trim();
  const matchDate = String(formData.get("match_date") || "");
  const matchTime = String(formData.get("match_time") || "");
  const venue = String(formData.get("venue") || "").trim();
  const competition = String(formData.get("competition") || "").trim();
  const isHome = String(formData.get("is_home") || "");

  if (!["seniors", "reserves"].includes(team)) {
    throw new Error("Please select a valid team.");
  }

  if (!opponent || !matchDate || !venue) {
    throw new Error("Opponent, date and venue are required.");
  }

  if (!["true", "false"].includes(isHome)) {
    throw new Error("Please select home or away.");
  }

  if (matchTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(matchTime)) {
    throw new Error("Please enter a valid match time.");
  }

  const { data, error } = await supabase
    .from("fixtures")
    .insert({
      team,
      opponent,
      match_date: matchDate,
      match_time: matchTime || null,
      venue,
      competition: competition || null,
      is_home: isHome === "true",
      status: "upcoming",
    })
    .select("id")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/members/dashboard/fixtures");
  revalidatePath("/");

  redirect("/members/dashboard/fixtures");
}
