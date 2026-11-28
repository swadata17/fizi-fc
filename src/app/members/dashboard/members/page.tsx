
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import AddMemberForm from "./components/AddMemberForm";

export default async function MemberManagementPage() {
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
    .single();

  if (!profile?.is_active || profile.role !== "administrator") {
    redirect("/members/dashboard");
  }

  const { data: members, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, team, is_active, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Unable to load club members.");
  }

  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <header className="border-b border-white/10 bg-[#0b192a] px-8 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/members/dashboard" className="flex items-center gap-3">
            <img
              src="/fizi-logo.png"
              alt="FIZI FC Crest"
              className="h-12 w-12 object-contain"
            />
            <span className="text-2xl font-black">
              FIZI <span className="text-yellow-400">FC.</span>
            </span>
          </Link>

          <span className="text-sm font-bold text-yellow-400">
            ADMINISTRATION
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-8 py-12">
        <Link
          href="/members/dashboard"
          className="text-sm font-bold text-yellow-400 hover:text-yellow-300"
        >
          ← BACK TO DASHBOARD
        </Link>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
              CLUB ADMINISTRATION
            </p>
            <h1 className="mt-3 text-4xl font-black">
              MEMBER MANAGEMENT
            </h1>
            <p className="mt-3 text-slate-400">
              Manage FIZI FC players, coaches and committee members.
            </p>
          </div>

          <details className="w-full max-w-md">
  <summary className="cursor-pointer rounded-md bg-yellow-400 px-6 py-4 text-center text-sm font-black text-black hover:bg-yellow-300">
    + ADD MEMBER
  </summary>

  <div className="mt-5 rounded-xl border border-white/10 bg-[#0b192a] p-6">
    <h2 className="mb-5 text-xl font-black">INVITE NEW MEMBER</h2>
    <AddMemberForm />
  </div>
</details>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#0b192a] p-6">
            <p className="text-sm text-slate-400">TOTAL MEMBERS</p>
            <p className="mt-3 text-4xl font-black">{members?.length ?? 0}</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0b192a] p-6">
            <p className="text-sm text-slate-400">ACTIVE MEMBERS</p>
            <p className="mt-3 text-4xl font-black text-green-400">
              {members?.filter((member) => member.is_active).length ?? 0}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0b192a] p-6">
            <p className="text-sm text-slate-400">INACTIVE MEMBERS</p>
            <p className="mt-3 text-4xl font-black text-red-400">
              {members?.filter((member) => !member.is_active).length ?? 0}
            </p>
          </div>
        </div>

        <div className="mt-10 overflow-hidden rounded-xl border border-white/10 bg-[#0b192a]">
          <div className="border-b border-white/10 p-6">
            <h2 className="text-xl font-black">MEMBER DIRECTORY</h2>
            <p className="mt-2 text-sm text-slate-400">
              Registered FIZI FC accounts.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#102238] text-xs text-slate-400">
                <tr>
                  <th className="px-6 py-4">MEMBER</th>
                  <th className="px-6 py-4">ROLE</th>
                  <th className="px-6 py-4">TEAM</th>
                  <th className="px-6 py-4">STATUS</th>
                </tr>
              </thead>

              <tbody>
                {members?.map((member) => (
                  <tr
                    key={member.id}
                    className="border-t border-white/10"
                  >
                    <td className="px-6 py-5">
                      <p className="font-bold">{member.full_name}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        {member.email}
                      </p>
                    </td>

                    <td className="px-6 py-5 capitalize">
                      {member.role}
                    </td>

                    <td className="px-6 py-5 capitalize">
                      {member.team || "Unassigned"}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={
                          member.is_active
                            ? "rounded-full bg-green-500/10 px-3 py-1 text-xs font-bold text-green-400"
                            : "rounded-full bg-red-500/10 px-3 py-1 text-xs font-bold text-red-400"
                        }
                      >
                        {member.is_active ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </td>
                  </tr>
                ))}

                {(!members || members.length === 0) && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-slate-400"
                    >
                      No members have been registered yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
