
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { updatePlayer } from "./actions";

export default async function SquadsPage() {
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

  const { data: players, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, team, is_active")
    .eq("role", "player")
    .in("team", ["seniors", "reserves"])
    .order("full_name");

  const seniors =
    players?.filter((player) => player.team === "seniors") || [];

  const reserves =
    players?.filter((player) => player.team === "reserves") || [];

  function SquadSection({
    title,
    members,
  }: {
    title: string;
    members: typeof seniors;
  }) {
    return (
      <section className="rounded-xl border border-white/10 bg-[#0b192a] p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black">{title}</h2>
          <span className="rounded-full bg-yellow-400/10 px-3 py-1 text-sm font-bold text-yellow-400">
            {members.length} PLAYERS
          </span>
        </div>

        {members.length === 0 ? (
          <p className="mt-6 text-sm text-slate-400">
            No players assigned to this squad yet.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {members.map((player) => (
              <div
                key={player.id}
                className="rounded-lg border border-white/10 bg-[#07111f] p-4"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-bold">
                      {player.full_name || "Unnamed player"}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      {player.email}
                    </p>
                    <p
                      className={
                        player.is_active
                          ? "mt-2 text-xs font-bold text-green-400"
                          : "mt-2 text-xs font-bold text-red-400"
                      }
                    >
                      {player.is_active
                        ? "ACTIVE ACCOUNT"
                        : "INACTIVE ACCOUNT"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <form action={updatePlayer} className="flex gap-2">
                      <input
                        type="hidden"
                        name="playerId"
                        value={player.id}
                      />
                      <input
                        type="hidden"
                        name="isActive"
                        value={String(player.is_active)}
                      />

                      <select
                        name="team"
                        defaultValue={player.team || "seniors"}
                        className="rounded-lg border border-white/10 bg-[#13243a] px-3 py-2 text-sm text-white"
                        aria-label={`Squad for ${player.full_name}`}
                      >
                        <option value="seniors">Seniors</option>
                        <option value="reserves">Reserves</option>
                      </select>

                      <button
                        type="submit"
                        className="rounded-lg bg-yellow-400 px-3 py-2 text-xs font-black text-black hover:bg-yellow-300"
                      >
                        SAVE SQUAD
                      </button>
                    </form>

                    <form action={updatePlayer}>
                      <input
                        type="hidden"
                        name="playerId"
                        value={player.id}
                      />
                      <input
                        type="hidden"
                        name="team"
                        value={player.team || "seniors"}
                      />
                      <input
                        type="hidden"
                        name="isActive"
                        value={String(!player.is_active)}
                      />

                      <button
                        type="submit"
                        className={
                          player.is_active
                            ? "rounded-lg border border-red-400/40 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-400/10"
                            : "rounded-lg border border-green-400/40 px-3 py-2 text-xs font-bold text-green-400 hover:bg-green-400/10"
                        }
                      >
                        {player.is_active ? "DEACTIVATE" : "ACTIVATE"}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">
        <a
          href="/members/dashboard"
          className="text-sm font-bold text-yellow-400 hover:text-yellow-300"
        >
          ← BACK TO DASHBOARD
        </a>

        <div className="mt-8">
          <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
            FIZI FC ADMINISTRATION
          </p>
          <h1 className="mt-3 text-4xl font-black">
            SQUAD MANAGEMENT
          </h1>
          <p className="mt-3 text-slate-400">
            Manage Seniors and Reserves player registrations and squad membership.
          </p>
        </div>

        {error ? (
          <p className="mt-8 text-red-400">
            Unable to retrieve squad members: {error.message}
          </p>
        ) : (
          <>
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              <SquadSection title="SENIORS" members={seniors} />
              <SquadSection title="RESERVES" members={reserves} />
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-[#0b192a] p-6">
                <p className="text-sm text-slate-400">TOTAL PLAYERS</p>
                <p className="mt-3 text-4xl font-black">
                  {seniors.length + reserves.length}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#0b192a] p-6">
                <p className="text-sm text-slate-400">SENIORS</p>
                <p className="mt-3 text-4xl font-black text-yellow-400">
                  {seniors.length}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#0b192a] p-6">
                <p className="text-sm text-slate-400">RESERVES</p>
                <p className="mt-3 text-4xl font-black text-yellow-400">
                  {reserves.length}
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
