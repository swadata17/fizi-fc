
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function verifyAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be logged in.");
  }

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

  return supabase;
}

export async function updateFixture(formData: FormData) {
  const supabase = await verifyAdmin();

  const id = String(formData.get("fixtureId") || "");
  const team = String(formData.get("team") || "");
  const opponent = String(formData.get("opponent") || "").trim();
  const matchDate = String(formData.get("match_date") || "");
  const matchTime = String(formData.get("match_time") || "");
  const venue = String(formData.get("venue") || "").trim();
  const competition = String(formData.get("competition") || "").trim();
  const isHome = String(formData.get("is_home") || "");
  const status = String(formData.get("status") || "");
  const homeScoreValue = String(formData.get("home_score") ?? "");
  const awayScoreValue = String(formData.get("away_score") ?? "");

  if (!id) throw new Error("Fixture ID is required.");

  if (!["seniors", "reserves"].includes(team)) {
    throw new Error("Invalid team selection.");
  }

  if (!opponent || !matchDate || !venue) {
    throw new Error("Opponent, date and venue are required.");
  }

  if (!["true", "false"].includes(isHome)) {
    throw new Error("Invalid home or away selection.");
  }

  if (!["upcoming", "played", "postponed", "cancelled"].includes(status)) {
    throw new Error("Invalid fixture status.");
  }

  if (
    matchTime &&
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(matchTime)
  ) {
    throw new Error("Invalid match time.");
  }

  const parseScore = (value: string) => {
    if (value === "") return null;

    if (!/^\d+$/.test(value)) {
      throw new Error("Scores must be whole numbers.");
    }

    const score = Number(value);

    if (!Number.isSafeInteger(score) || score < 0) {
      throw new Error("Invalid score.");
    }

    return score;
  };

  const homeScore = parseScore(homeScoreValue);
  const awayScore = parseScore(awayScoreValue);

  if (
    status === "played" &&
    (homeScore === null || awayScore === null)
  ) {
    throw new Error("Enter both scores before marking a match as played.");
  }

  const { error } = await supabase
    .from("fixtures")
    .update({
      team,
      opponent,
      match_date: matchDate,
      match_time: matchTime || null,
      venue,
      competition: competition || null,
      is_home: isHome === "true",
      status,
      home_score: homeScore,
      away_score: awayScore,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/members/dashboard/fixtures");
  revalidatePath(`/members/dashboard/fixtures/${id}`);
  revalidatePath("/");

  redirect("/members/dashboard/fixtures");
}

export async function deleteFixture(formData: FormData) {
  const supabase = await verifyAdmin();

  const id = String(formData.get("fixtureId") || "");

  if (!id) {
    throw new Error("Fixture ID is required.");
  }

  const { error } = await supabase
    .from("fixtures")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/members/dashboard/fixtures");
  revalidatePath("/");

  redirect("/members/dashboard/fixtures");
}
