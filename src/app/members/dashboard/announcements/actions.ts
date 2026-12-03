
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
    redirect("/members/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (
    !profile ||
    profile.role !== "administrator" ||
    !profile.is_active
  ) {
    redirect("/members/login");
  }

  return { supabase, user };
}

export async function createAnnouncement(formData: FormData) {
  const { supabase, user } = await verifyAdmin();

  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const status = String(formData.get("status") || "draft");

  if (!title || !content || !["draft", "published"].includes(status)) {
    throw new Error("Please provide a valid title, content and status.");
  }

  const { error } = await supabase.from("announcements").insert({
    title,
    content,
    status,
    created_by: user.id,
    published_at:
      status === "published" ? new Date().toISOString() : null,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/members/dashboard/announcements");
  revalidatePath("/");
  redirect("/members/dashboard/announcements");
}

export async function updateAnnouncement(formData: FormData) {
  const { supabase } = await verifyAdmin();

  const id = String(formData.get("id") || "");
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const status = String(formData.get("status") || "");

  if (
    !id ||
    !title ||
    !content ||
    !["draft", "published"].includes(status)
  ) {
    throw new Error("Please provide valid announcement details.");
  }

  const { error } = await supabase
    .from("announcements")
    .update({
      title,
      content,
      status,
      published_at:
        status === "published" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/members/dashboard/announcements");
  revalidatePath("/");
  redirect("/members/dashboard/announcements");
}

export async function deleteAnnouncement(formData: FormData) {
  const { supabase } = await verifyAdmin();

  const id = String(formData.get("id") || "");

  if (!id) {
    throw new Error("Announcement ID is missing.");
  }

  const { error } = await supabase
    .from("announcements")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/members/dashboard/announcements");
  revalidatePath("/");
  redirect("/members/dashboard/announcements");
}
