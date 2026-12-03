
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from "./actions";

export default async function AnnouncementsPage() {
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

  const { data: announcements, error } = await supabase
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });

  const allAnnouncements = announcements || [];
  const publishedCount = allAnnouncements.filter(
    (item) => item.status === "published"
  ).length;
  const draftCount = allAnnouncements.filter(
    (item) => item.status === "draft"
  ).length;

  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/members/dashboard"
          className="text-sm font-semibold text-yellow-400 hover:text-yellow-300"
        >
          ← BACK TO DASHBOARD
        </Link>

        <div className="mt-8 mb-10">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-yellow-400">
            Club Management
          </p>
          <h1 className="mt-3 text-3xl font-black uppercase md:text-4xl">
            Club Announcements
          </h1>
          <p className="mt-3 text-gray-400">
            Create, manage and publish important FIZI FC updates.
          </p>
        </div>

        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#0d1b2b] p-5">
            <p className="text-sm text-gray-400">Total announcements</p>
            <p className="mt-2 text-3xl font-black">
              {allAnnouncements.length}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0d1b2b] p-5">
            <p className="text-sm text-gray-400">Published</p>
            <p className="mt-2 text-3xl font-black text-green-400">
              {publishedCount}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0d1b2b] p-5">
            <p className="text-sm text-gray-400">Drafts</p>
            <p className="mt-2 text-3xl font-black text-yellow-400">
              {draftCount}
            </p>
          </div>
        </div>

        <section className="mb-12 rounded-xl border border-white/10 bg-[#0d1b2b] p-6">
          <h2 className="mb-6 text-xl font-black uppercase">
            Create Announcement
          </h2>

          <form action={createAnnouncement} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-300">
                Announcement Title
              </label>
              <input
                type="text"
                name="title"
                required
                maxLength={150}
                placeholder="Enter announcement title"
                className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-300">
                Announcement Content
              </label>
              <textarea
                name="content"
                required
                rows={6}
                placeholder="Write your announcement..."
                className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-300">
                Publication Status
              </label>
              <select
                name="status"
                defaultValue="draft"
                className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
              >
                <option value="draft">Save as Draft</option>
                <option value="published">Publish Immediately</option>
              </select>
            </div>

            <button
              type="submit"
              className="rounded-lg bg-yellow-400 px-6 py-3 font-black text-black transition hover:bg-yellow-300"
            >
              CREATE ANNOUNCEMENT
            </button>
          </form>
        </section>

        <section>
          <h2 className="mb-6 text-xl font-black uppercase">
            Manage Announcements
          </h2>

          {error ? (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-5 text-red-300">
              Unable to load announcements: {error.message}
            </p>
          ) : allAnnouncements.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#0d1b2b] p-8 text-center">
              <h3 className="text-lg font-bold">
                No announcements yet
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                Your announcements will appear here once created.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {allAnnouncements.map((announcement) => (
                <article
                  key={announcement.id}
                  className="rounded-xl border border-white/10 bg-[#0d1b2b] p-6"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-black uppercase ${
                        announcement.status === "published"
                          ? "bg-green-500/15 text-green-400"
                          : "bg-yellow-500/15 text-yellow-400"
                      }`}
                    >
                      {announcement.status}
                    </span>

                    <span className="text-xs text-gray-500">
                      Created:{" "}
                      {new Date(
                        announcement.created_at
                      ).toLocaleDateString("en-AU")}
                    </span>
                  </div>

                  <form action={updateAnnouncement} className="space-y-4">
                    <input
                      type="hidden"
                      name="id"
                      value={announcement.id}
                    />

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-gray-300">
                        Title
                      </label>
                      <input
                        type="text"
                        name="title"
                        required
                        maxLength={150}
                        defaultValue={announcement.title}
                        className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-gray-300">
                        Content
                      </label>
                      <textarea
                        name="content"
                        required
                        rows={5}
                        defaultValue={announcement.content}
                        className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-gray-300">
                        Status
                      </label>
                      <select
                        name="status"
                        defaultValue={announcement.status}
                        className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      className="rounded-lg bg-yellow-400 px-5 py-3 text-sm font-black text-black hover:bg-yellow-300"
                    >
                      SAVE CHANGES
                    </button>
                  </form>

                  <div className="mt-5 border-t border-white/10 pt-5">
                    <form action={deleteAnnouncement}>
                      <input
                        type="hidden"
                        name="id"
                        value={announcement.id}
                      />
                      <button
                        type="submit"
                        className="rounded-lg border border-red-500/40 px-5 py-2 text-sm font-bold text-red-400 hover:bg-red-500/10"
                      >
                        DELETE ANNOUNCEMENT
                      </button>
                    </form>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
