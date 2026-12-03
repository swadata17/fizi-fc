
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import RichTextEditor from "@/components/media/RichTextEditor";
import CoverImageUpload from "@/components/media/CoverImageUpload";
import {
  createStory,
  updateStory,
  deleteStory,
  createSocialPost,
  deleteSocialPost,
} from "./actions";

const categories = [
  "Match Report",
  "Club News",
  "Player News",
  "Announcements",
  "Community",
];

export default async function MediaCentrePage() {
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

  const [
    { data: stories, error: storiesError },
    { data: socialPosts, error: socialError },
  ] = await Promise.all([
    supabase
      .from("stories")
      .select("*")
      .order("created_at", { ascending: false }),

    supabase
      .from("social_posts")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
  ]);

  const allStories = stories || [];
  const allSocialPosts = socialPosts || [];

  const publishedCount = allStories.filter(
    (story) => story.status === "published"
  ).length;

  const draftCount = allStories.filter(
    (story) => story.status === "draft"
  ).length;

  const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-300";

  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/members/dashboard"
          className="text-sm font-bold text-yellow-400 hover:text-yellow-300"
        >
          &larr; BACK TO DASHBOARD
        </Link>

        <header className="mb-10 mt-8">
          <p className="text-sm font-black uppercase tracking-[0.3em] text-yellow-400">
            Club Management
          </p>

          <h1 className="mt-3 text-3xl font-black uppercase md:text-5xl">
            FIZI FC Media Centre
          </h1>

          <p className="mt-3 max-w-2xl text-gray-400">
            Create club articles, publish match reports and manage
            the stories and social updates displayed on the website.
          </p>
        </header>

        {/* STATISTICS */}
        <section className="mb-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#0d1b2b] p-5">
            <p className="text-sm text-gray-400">Total stories</p>
            <p className="mt-2 text-3xl font-black">
              {allStories.length}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0d1b2b] p-5">
            <p className="text-sm text-gray-400">Published stories</p>
            <p className="mt-2 text-3xl font-black text-green-400">
              {publishedCount}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0d1b2b] p-5">
            <p className="text-sm text-gray-400">Draft stories</p>
            <p className="mt-2 text-3xl font-black text-yellow-400">
              {draftCount}
            </p>
          </div>
        </section>

        {/* CREATE STORY */}
        <section className="mb-12 rounded-xl border border-white/10 bg-[#0d1b2b] p-6 md:p-8">
          <div className="mb-6">
            <p className="text-xs font-black uppercase tracking-[0.25em] text-yellow-400">
              Editorial
            </p>

            <h2 className="mt-2 text-2xl font-black uppercase">
              Create a new story
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Add a cover photo, format your article and choose when
              it should appear on the public website.
            </p>
          </div>

          <form action={createStory} className="space-y-5">
            <div>
              <label className={labelClass}>Story title *</label>
              <input
                name="title"
                type="text"
                required
                maxLength={180}
                placeholder="Example: FIZI FC secure an important victory"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Short introduction *
              </label>

              <textarea
                name="excerpt"
                required
                rows={3}
                maxLength={350}
                placeholder="Write a short summary that will appear on the homepage..."
                className={inputClass}
              />

              <p className="mt-1 text-xs text-gray-500">
                Keep this short. It will be used as the story preview.
              </p>
            </div>

            <div>
              <label className={labelClass}>Full article *</label>

              <RichTextEditor name="content" />

              <p className="mt-2 text-xs text-gray-500">
                Use the toolbar to add headings, bold text, lists,
                quotations, links and images.
              </p>
            </div>

            <div>
              <label className={labelClass}>Cover image</label>
              <CoverImageUpload />
            </div>

            <div>
              <label className={labelClass}>Story category *</label>

              <select
                name="category"
                defaultValue="Club News"
                required
                className={inputClass}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#07111f] p-4">
              <input
                type="checkbox"
                name="is_featured"
                className="h-5 w-5 accent-yellow-400"
              />

              <span>
                <span className="block font-bold">
                  Feature this story
                </span>
                <span className="mt-1 block text-xs text-gray-400">
                  Mark this article as a featured story.
                </span>
              </span>
            </label>

            <div>
              <label className={labelClass}>
                Publication status
              </label>

              <select
                name="status"
                defaultValue="draft"
                className={inputClass}
              >
                <option value="draft">Save as Draft</option>
                <option value="published">Publish Immediately</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-yellow-400 px-6 py-4 font-black text-black transition hover:bg-yellow-300 sm:w-auto"
            >
              CREATE STORY
            </button>
          </form>
        </section>

        {/* MANAGE STORIES */}
        <section className="mb-14">
          <div className="mb-6">
            <p className="text-xs font-black uppercase tracking-[0.25em] text-yellow-400">
              Story library
            </p>

            <h2 className="mt-2 text-2xl font-black uppercase">
              Manage stories
            </h2>
          </div>

          {storiesError ? (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-5 text-red-300">
              Unable to load stories: {storiesError.message}
            </p>
          ) : allStories.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#0d1b2b] p-8 text-center">
              <h3 className="text-lg font-bold">No stories yet</h3>
              <p className="mt-2 text-sm text-gray-400">
                Your articles will appear here after you create them.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {allStories.map((story) => (
                <article
                  key={story.id}
                  className="rounded-xl border border-white/10 bg-[#0d1b2b] p-5 md:p-6"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-black uppercase ${
                          story.status === "published"
                            ? "bg-green-500/15 text-green-400"
                            : "bg-yellow-500/15 text-yellow-400"
                        }`}
                      >
                        {story.status}
                      </span>

                      {story.is_featured && (
                        <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-black uppercase text-blue-300">
                          Featured
                        </span>
                      )}
                    </div>

                    <span className="text-xs text-gray-500">
                      {new Date(story.created_at).toLocaleDateString("en-AU")}
                    </span>
                  </div>

                  {story.cover_image_url && (
                    <div className="relative mb-5 aspect-video overflow-hidden rounded-lg">
                      <Image
                        src={story.cover_image_url}
                        alt={story.title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  )}

                  <form action={updateStory} className="space-y-4">
                    <input
                      type="hidden"
                      name="id"
                      value={story.id}
                    />

                    <div>
                      <label className={labelClass}>Story title</label>
                      <input
                        name="title"
                        required
                        maxLength={180}
                        defaultValue={story.title}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Short introduction
                      </label>

                      <textarea
                        name="excerpt"
                        required
                        rows={2}
                        maxLength={350}
                        defaultValue={story.excerpt}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Full article</label>

                      <RichTextEditor
                        name="content"
                        initialContent={story.content}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Replace cover image (optional)
                      </label>

                      <CoverImageUpload
                        initialUrl={story.cover_image_url}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Category</label>

                      <select
                        name="category"
                        defaultValue={story.category}
                        className={inputClass}
                      >
                        {categories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>

                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        name="is_featured"
                        defaultChecked={story.is_featured}
                        className="h-5 w-5 accent-yellow-400"
                      />

                      <span className="text-sm font-semibold text-gray-300">
                        Featured story
                      </span>
                    </label>

                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        name="status"
                        defaultValue={story.status}
                        className="rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>

                      <button
                        type="submit"
                        className="rounded-lg bg-yellow-400 px-5 py-3 text-sm font-black text-black hover:bg-yellow-300"
                      >
                        SAVE CHANGES
                      </button>
                    </div>
                  </form>

                  <form
                    action={deleteStory}
                    className="mt-4 border-t border-white/10 pt-4"
                  >
                    <input
                      type="hidden"
                      name="id"
                      value={story.id}
                    />

                    <button
                      type="submit"
                      className="text-sm font-bold text-red-400 hover:text-red-300"
                    >
                      DELETE STORY
                    </button>
                  </form>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* INSTAGRAM POSTS */}
        <section className="rounded-xl border border-white/10 bg-[#0d1b2b] p-6 md:p-8">
          <div className="mb-6">
            <p className="text-xs font-black uppercase tracking-[0.25em] text-yellow-400">
              Social media
            </p>

            <h2 className="mt-2 text-2xl font-black uppercase">
              Instagram updates
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Add Instagram post links to feature on the public website.
            </p>
          </div>

          <form action={createSocialPost} className="mb-8 space-y-4">
            <div>
              <label className={labelClass}>
                Instagram post URL *
              </label>

              <input
                name="post_url"
                type="url"
                required
                placeholder="https://www.instagram.com/p/..."
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Caption (optional)
              </label>

              <textarea
                name="caption"
                rows={2}
                placeholder="Add a short description..."
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              className="rounded-lg bg-yellow-400 px-6 py-3 font-black text-black hover:bg-yellow-300"
            >
              ADD INSTAGRAM POST
            </button>
          </form>

          {socialError ? (
            <p className="text-sm text-red-300">
              Unable to load social posts: {socialError.message}
            </p>
          ) : allSocialPosts.length === 0 ? (
            <p className="rounded-lg border border-white/10 p-5 text-sm text-gray-400">
              No Instagram posts have been added yet.
            </p>
          ) : (
            <div className="space-y-3">
              {allSocialPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#07111f] p-4"
                >
                  <div className="min-w-0">
                    <p className="font-bold">Instagram post</p>

                    {post.caption && (
                      <p className="mt-1 text-sm text-gray-400">
                        {post.caption}
                      </p>
                    )}

                    <a
                      href={post.post_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 block break-all text-xs text-yellow-400 hover:underline"
                    >
                      {post.post_url}
                    </a>
                  </div>

                  <form action={deleteSocialPost}>
                    <input
                      type="hidden"
                      name="id"
                      value={post.id}
                    />

                    <button
                      type="submit"
                      className="text-sm font-bold text-red-400 hover:text-red-300"
                    >
                      DELETE
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="mt-8">
          <Link
            href="/members/dashboard"
            className="text-sm font-bold text-yellow-400 hover:text-yellow-300"
          >
            &larr; RETURN TO MEMBERS DASHBOARD
          </Link>
        </div>
      </div>
    </main>
  );
}
