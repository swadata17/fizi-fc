
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function verifyAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/members/login");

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

function makeSlug(title: string) {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${base}-${Date.now().toString(36)}`;
}

function getCoverImageUrl(formData: FormData) {
  const value = String(formData.get("cover_image_url") || "").trim();

  if (!value) return null;

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(value);
  } catch {
    throw new Error("Please upload a valid cover image.");
  }

  if (parsedUrl.protocol !== "https:") {
    throw new Error("The cover image URL must use HTTPS.");
  }

  return value;
}

export async function createStory(formData: FormData) {
  const { supabase, user } = await verifyAdmin();

  const title = String(formData.get("title") || "").trim();
  const excerpt = String(formData.get("excerpt") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const category = String(formData.get("category") || "Club News");
  const status = String(formData.get("status") || "draft");
  const featured = formData.get("is_featured") === "on";

  const allowedCategories = [
    "Match Report",
    "Club News",
    "Player News",
    "Announcements",
    "Community",
  ];

  if (
    !title ||
    !excerpt ||
    !content ||
    !allowedCategories.includes(category) ||
    !["draft", "published"].includes(status)
  ) {
    throw new Error("Please complete all required story fields.");
  }

  const coverImageUrl = getCoverImageUrl(formData);

  const { error } = await supabase.from("stories").insert({
    title,
    slug: makeSlug(title),
    excerpt,
    content,
    category,
    status,
    is_featured: featured,
    cover_image_url: coverImageUrl,
    created_by: user.id,
    published_at:
      status === "published" ? new Date().toISOString() : null,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/members/dashboard/media");
  revalidatePath("/");
  redirect("/members/dashboard/media");
}

export async function updateStory(formData: FormData) {
  const { supabase } = await verifyAdmin();

  const id = String(formData.get("id") || "");
  const title = String(formData.get("title") || "").trim();
  const excerpt = String(formData.get("excerpt") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const category = String(formData.get("category") || "");
  const status = String(formData.get("status") || "");
  const featured = formData.get("is_featured") === "on";

  const allowedCategories = [
    "Match Report",
    "Club News",
    "Player News",
    "Announcements",
    "Community",
  ];

  if (
    !id ||
    !title ||
    !excerpt ||
    !content ||
    !allowedCategories.includes(category) ||
    !["draft", "published"].includes(status)
  ) {
    throw new Error("Please provide valid story details.");
  }

  const coverImageUrl = getCoverImageUrl(formData);

  const updates: Record<string, unknown> = {
    title,
    excerpt,
    content,
    category,
    status,
    is_featured: featured,
    updated_at: new Date().toISOString(),
  };

  if (coverImageUrl) {
    updates.cover_image_url = coverImageUrl;
  }

  if (status === "published") {
    const { data: existing } = await supabase
      .from("stories")
      .select("published_at")
      .eq("id", id)
      .maybeSingle();

    updates.published_at =
      existing?.published_at || new Date().toISOString();
  } else {
    updates.published_at = null;
  }

  const { error } = await supabase
    .from("stories")
    .update(updates)
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/members/dashboard/media");
  revalidatePath("/");
  redirect("/members/dashboard/media");
}

export async function deleteStory(formData: FormData) {
  const { supabase } = await verifyAdmin();

  const id = String(formData.get("id") || "");

  if (!id) throw new Error("Story ID is missing.");

  const { error } = await supabase
    .from("stories")
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/members/dashboard/media");
  revalidatePath("/");
  redirect("/members/dashboard/media");
}

export async function createSocialPost(formData: FormData) {
  const { supabase, user } = await verifyAdmin();

  const postUrl = String(formData.get("post_url") || "").trim();
  const caption = String(formData.get("caption") || "").trim();

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(postUrl);
  } catch {
    throw new Error("Please enter a valid Instagram post URL.");
  }

  if (
    parsedUrl.hostname !== "instagram.com" &&
    parsedUrl.hostname !== "www.instagram.com"
  ) {
    throw new Error("Please enter a link from Instagram.");
  }

  const { error } = await supabase.from("social_posts").insert({
    platform: "Instagram",
    post_url: postUrl,
    caption: caption || null,
    is_published: true,
    created_by: user.id,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/members/dashboard/media");
  revalidatePath("/");
  redirect("/members/dashboard/media");
}

export async function deleteSocialPost(formData: FormData) {
  const { supabase } = await verifyAdmin();

  const id = String(formData.get("id") || "");

  if (!id) throw new Error("Social post ID is missing.");

  const { error } = await supabase
    .from("social_posts")
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/members/dashboard/media");
  revalidatePath("/");
  redirect("/members/dashboard/media");
}
