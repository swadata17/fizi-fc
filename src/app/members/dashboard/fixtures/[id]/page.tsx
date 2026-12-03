
import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { updateFixture, deleteFixture } from "./actions";

type FixturePageProps = {
  params: Promise<{ id: string }>;
};

export default async function FixtureManagementPage({
  params,
}: FixturePageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/members/login");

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
    redirect("/members/dashboard");
  }

  const { data: fixture, error } = await supabase
    .from("fixtures")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to retrieve fixture.");
  }

  if (!fixture) notFound();

  const matchDate = fixture.match_date
    ? String(fixture.match_date).slice(0, 10)
    : "";

  const matchTime = fixture.match_time
    ? String(fixture.match_time).slice(0, 5)
    : "";

  return (
    <main className="min-h-screen bg-[#07111f] px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">

        <Link
          href="/members/dashboard/fixtures"
          className="text-sm font-bold text-yellow-400 hover:text-yellow-300"
        >
          ← BACK TO FIXTURES
        </Link>

        <div className="mt-8">
          <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
            FIZI FC ADMINISTRATION
          </p>

          <h1 className="mt-3 text-4xl font-black">
            MANAGE FIXTURE
          </h1>

          <p className="mt-3 text-slate-400">
            Edit match details, record scores and update match status.
          </p>
        </div>

        {/* EDIT FIXTURE */}
        <form
          action={updateFixture}
          className="mt-10 space-y-6 rounded-xl border border-white/10 bg-[#0b192a] p-8"
        >
          <input type="hidden" name="fixtureId" value={fixture.id} />

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-300">
              TEAM
            </label>
            <select
              name="team"
              defaultValue={fixture.team}
              required
              className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
            >
              <option value="seniors">Seniors</option>
              <option value="reserves">Reserves</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-300">
              OPPONENT
            </label>
            <input
              name="opponent"
              type="text"
              required
              maxLength={100}
              defaultValue={fixture.opponent}
              className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                MATCH DATE
              </label>
              <input
                name="match_date"
                type="date"
                required
                defaultValue={matchDate}
                className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                KICK-OFF TIME
              </label>
              <input
                name="match_time"
                type="time"
                defaultValue={matchTime}
                className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-300">
              HOME OR AWAY
            </label>
            <select
              name="is_home"
              defaultValue={String(fixture.is_home)}
              required
              className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
            >
              <option value="true">Home</option>
              <option value="false">Away</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-300">
              VENUE
            </label>
            <input
              name="venue"
              type="text"
              required
              maxLength={150}
              defaultValue={fixture.venue}
              className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-300">
              COMPETITION
            </label>
            <input
              name="competition"
              type="text"
              maxLength={100}
              defaultValue={fixture.competition || ""}
              placeholder="e.g. Division Two"
              className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
            />
          </div>

          <div className="border-t border-white/10 pt-6">
            <h2 className="text-xl font-black">MATCH RESULT</h2>
            <p className="mt-2 text-sm text-slate-400">
              Enter the home and away team scores.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                HOME TEAM SCORE
              </label>
              <input
                name="home_score"
                type="number"
                min="0"
                step="1"
                defaultValue={fixture.home_score ?? ""}
                placeholder="0"
                className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                AWAY TEAM SCORE
              </label>
              <input
                name="away_score"
                type="number"
                min="0"
                step="1"
                defaultValue={fixture.away_score ?? ""}
                placeholder="0"
                className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-slate-300">
              MATCH STATUS
            </label>
            <select
              name="status"
              defaultValue={fixture.status}
              required
              className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
            >
              <option value="upcoming">Upcoming</option>
              <option value="played">Played</option>
              <option value="postponed">Postponed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-yellow-400 px-6 py-4 font-black text-[#07111f] transition hover:bg-yellow-300"
          >
            SAVE FIXTURE CHANGES
          </button>
        </form>

        {/* DELETE FIXTURE */}
        <section className="mt-8 rounded-xl border border-red-500/20 bg-[#0b192a] p-8">
          <h2 className="text-xl font-black text-red-400">
            DELETE FIXTURE
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Permanently remove this fixture and its recorded result.
            This action cannot be undone.
          </p>

          <form action={deleteFixture} className="mt-6">
            <input
              type="hidden"
              name="fixtureId"
              value={fixture.id}
            />

            <button
              type="submit"
              className="w-full rounded-lg border border-red-500/40 px-6 py-4 font-black text-red-400 transition hover:bg-red-500/10"
            >
              DELETE THIS FIXTURE
            </button>
          </form>
        </section>

      </div>
    </main>
  );
}
