
import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { updateMemberAccount } from "./actions";

type MemberPageProps = {
  params: Promise<{ id: string }>;
};

export default async function MemberProfilePage({
  params,
}: MemberPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/members/login");
  }

  const { data: adminProfile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .single();

  if (
    !adminProfile ||
    adminProfile.role !== "administrator" ||
    !adminProfile.is_active
  ) {
    redirect("/members/dashboard");
  }

  const { data: member, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, team, is_active, created_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to retrieve member profile.");
  }

  if (!member) {
    notFound();
  }

  const joinedDate = member.created_at
    ? new Date(member.created_at).toLocaleDateString("en-AU", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  return (
    <main className="min-h-screen bg-[#07111f] px-6 py-12 text-white">
      <div className="mx-auto max-w-5xl">

        <Link
          href="/members/dashboard/members"
          className="text-sm font-bold text-yellow-400 hover:text-yellow-300"
        >
          ← BACK TO MEMBER DIRECTORY
        </Link>

        <div className="mt-8">
          <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
            FIZI FC ADMINISTRATION
          </p>

          <h1 className="mt-3 text-4xl font-black">
            MEMBER PROFILE
          </h1>

          <p className="mt-3 text-slate-400">
            View and manage individual club member information.
          </p>
        </div>

        {/* MEMBER INFORMATION */}
        <section className="mt-10 rounded-xl border border-white/10 bg-[#0b192a] p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="text-sm text-slate-400">MEMBER NAME</p>

              <h2 className="mt-2 text-3xl font-black">
                {member.full_name || "Unnamed member"}
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                {member.email}
              </p>
            </div>

            <span
              className={
                member.is_active
                  ? "rounded-full bg-green-500/10 px-4 py-2 text-xs font-bold text-green-400"
                  : "rounded-full bg-red-500/10 px-4 py-2 text-xs font-bold text-red-400"
              }
            >
              {member.is_active ? "ACTIVE ACCOUNT" : "INACTIVE ACCOUNT"}
            </span>
          </div>

          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold text-slate-400">EMAIL ADDRESS</p>
              <p className="mt-2 font-semibold">{member.email}</p>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-400">MEMBER ROLE</p>
              <p className="mt-2 font-semibold capitalize">{member.role}</p>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-400">TEAM ASSIGNMENT</p>
              <p className="mt-2 font-semibold capitalize">
                {member.team || "Unassigned"}
              </p>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-400">ACCOUNT STATUS</p>
              <p
                className={
                  member.is_active
                    ? "mt-2 font-semibold text-green-400"
                    : "mt-2 font-semibold text-red-400"
                }
              >
                {member.is_active ? "Active" : "Inactive"}
              </p>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-400">DATE JOINED</p>
              <p className="mt-2 font-semibold">{joinedDate}</p>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-400">MEMBER ID</p>
              <p className="mt-2 break-all font-mono text-xs text-slate-400">
                {member.id}
              </p>
            </div>
          </div>
        </section>

        {/* ACCOUNT MANAGEMENT */}
        <section className="mt-8 rounded-xl border border-white/10 bg-[#0b192a] p-8">
          <h2 className="text-xl font-black">ACCOUNT MANAGEMENT</h2>

          <p className="mt-2 text-sm text-slate-400">
            Update this member's role, squad assignment and account access.
          </p>

          <form action={updateMemberAccount} className="mt-8 space-y-6">
            <input type="hidden" name="memberId" value={member.id} />

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                MEMBER ROLE
              </label>

              <select
                name="role"
                defaultValue={member.role}
                required
                className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
              >
                <option value="player">Player</option>
                <option value="coach">Coach</option>
                <option value="committee">Committee</option>
                <option value="administrator">Administrator</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                TEAM ASSIGNMENT
              </label>

              <select
                name="team"
                defaultValue={member.team || "committee"}
                required
                className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
              >
                <option value="seniors">Seniors</option>
                <option value="reserves">Reserves</option>
                <option value="committee">Committee</option>
              </select>

              <p className="mt-2 text-xs text-slate-500">
                Players must be assigned to Seniors or Reserves.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-300">
                ACCOUNT STATUS
              </label>

              <select
                name="isActive"
                defaultValue={String(member.is_active)}
                required
                className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white"
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            <div className="border-t border-white/10 pt-6">
              <button
                type="submit"
                className="w-full rounded-lg bg-yellow-400 px-6 py-4 font-black text-[#07111f] transition hover:bg-yellow-300 sm:w-auto"
              >
                SAVE MEMBER CHANGES
              </button>
            </div>
          </form>

          {member.id === user.id && (
            <p className="mt-5 text-xs text-yellow-400">
              Your own administrator role and account cannot be removed using these controls.
            </p>
          )}
        </section>

      </div>
    </main>
  );
}
