
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function FixturesManagementPage() {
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

  const { data: fixtures, error } = await supabase
    .from("fixtures")
    .select("*")
    .order("match_date", { ascending: true });

  if (error) {
    throw new Error("Unable to load fixtures.");
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">

        <Link
          href="/members/dashboard"
          className="text-sm font-bold text-yellow-400 hover:text-yellow-300"
        >
          ← BACK TO DASHBOARD
        </Link>

        <div className="mt-8">
          <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
            FIZI FC ADMINISTRATION
          </p>

          <h1 className="mt-3 text-4xl font-black">
            FIXTURES & RESULTS
          </h1>

          <p className="mt-3 text-slate-400">
            Manage upcoming matches and record team results.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#0b192a] p-6">
            <p className="text-sm text-slate-400">TOTAL FIXTURES</p>
            <p className="mt-2 text-3xl font-black">{fixtures.length}</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0b192a] p-6">
            <p className="text-sm text-slate-400">UPCOMING</p>
            <p className="mt-2 text-3xl font-black text-yellow-400">
              {fixtures.filter((f) => f.status === "upcoming").length}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0b192a] p-6">
            <p className="text-sm text-slate-400">PLAYED</p>
            <p className="mt-2 text-3xl font-black text-green-400">
              {fixtures.filter((f) => f.status === "played").length}
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-white/10 bg-[#0b192a] p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black">MATCH FIXTURES</h2>
              <p className="mt-2 text-sm text-slate-400">
                All Seniors and Reserves matches.
              </p>
            </div>

            <Link
              href="/members/dashboard/fixtures/new"
              className="rounded-lg bg-yellow-400 px-5 py-3 text-sm font-black text-[#07111f] hover:bg-yellow-300"
            >
              + ADD FIXTURE
            </Link>
          </div>

          {fixtures.length === 0 ? (
            <div className="mt-8 rounded-lg border border-dashed border-white/20 p-10 text-center">
              <p className="text-lg font-bold">NO FIXTURES YET</p>
              <p className="mt-2 text-sm text-slate-400">
                Add your first match fixture to get started.
              </p>
            </div>
          ) : (
            <div className="mt-8 space-y-4">
              {fixtures.map((fixture) => (
                <Link
                  key={fixture.id}
                  href={`/members/dashboard/fixtures/${fixture.id}`}
                  className="block rounded-lg border border-white/10 bg-[#07111f] p-5 transition hover:border-yellow-400/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-black uppercase text-yellow-400">
                        {fixture.team}
                      </span>

                      <h3 className="mt-2 text-xl font-black">
                        FIZI FC {fixture.is_home ? "vs" : "at"} {fixture.opponent}
                      </h3>

                      <p className="mt-2 text-sm text-slate-400">
                        {fixture.match_date}
                        {fixture.match_time
                          ? ` · ${fixture.match_time.slice(0, 5)}`
                          : ""}
                        {" · "}
                        {fixture.venue}
                      </p>
                    </div>

                    <div className="text-right">
                      {fixture.status === "played" &&
                      fixture.home_score !== null &&
                      fixture.away_score !== null ? (
                        <p className="text-2xl font-black">
                          {fixture.home_score} - {fixture.away_score}
                        </p>
                      ) : null}

                      <span className="mt-2 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase text-slate-300">
                        {fixture.status}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}
