
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { addFixture } from "../actions";

export default async function NewFixturePage() {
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
            ADD NEW FIXTURE
          </h1>

          <p className="mt-3 text-slate-400">
            Enter the details of the upcoming match.
          </p>
        </div>

        <form
          action={addFixture}
          className="mt-10 space-y-6 rounded-xl border border-white/10 bg-[#0b192a] p-8"
        >
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-300">
              TEAM
            </label>
            <select
              name="team"
              required
              defaultValue="seniors"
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
              placeholder="Enter opposing team"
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
              required
              defaultValue="true"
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
              placeholder="Enter match venue"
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
              placeholder="e.g. Division Two"
              className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
            />
          </div>

          <div className="border-t border-white/10 pt-6">
            <button
              type="submit"
              className="w-full rounded-lg bg-yellow-400 px-6 py-4 font-black text-[#07111f] transition hover:bg-yellow-300"
            >
              SAVE FIXTURE
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
