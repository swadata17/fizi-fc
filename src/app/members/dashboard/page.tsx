
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export default async function MembersDashboard() {
  await connection();
  const supabase = await createClient();

  // Verify the signed-in user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/members/login");
  }

  // Retrieve the member's profile
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, email, role, team, is_active")
    .eq("id", user.id)
    .single();

  // Only active members can access the dashboard
  if (error || !profile || !profile.is_active) {
    redirect("/members/login");
  }

  const isAdmin = profile.role === "administrator";

  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <header className="border-b border-white/10 bg-[#0b192a] px-8 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <a href="/" className="flex items-center gap-3">
            <img
              src="/fizi-logo.png"
              alt="FIZI FC Crest"
              className="h-12 w-12 object-contain"
            />
            <span className="text-2xl font-black">
              FIZI <span className="text-yellow-400">FC.</span>
            </span>
          </a>

          <span className="text-sm font-bold text-yellow-400">
            MEMBERS PORTAL
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-8 py-12">
        <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
          FIZI FC MEMBERS AREA
        </p>

        <h1 className="mt-3 text-4xl font-black">
          WELCOME ADMIN
        </h1>

        <p className="mt-3 text-slate-400">
          Your club dashboard and member information.
        </p>

        <div className="mt-8 rounded-xl border border-white/10 bg-[#0b192a] p-6">
          <p className="text-sm text-slate-400">YOUR ACCOUNT</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">EMAIL</p>
              <p className="mt-1 font-bold">{profile.email}</p>
            </div>

            <div>
              <p className="text-xs text-slate-500">ROLE</p>
              <p className="mt-1 font-bold capitalize">
                {profile.role}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">TEAM</p>
              <p className="mt-1 font-bold capitalize">
                {profile.team || "Not assigned"}
              </p>
            </div>
          </div>
        </div>

        <h2 className="mt-12 text-2xl font-black">
          CLUB MANAGEMENT
        </h2>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
  title: "Member Management",
  description: "Manage player, coach and committee accounts.",
  icon: "01",
},
{
  title: "Squad Management",
  description: "Manage Seniors and Reserves squads.",
  icon: "02",
},
{
  title: "Fixtures & Results",
  description: "Manage upcoming matches and results.",
  icon: "03",
},
{
  title: "Club Announcements",
  description: "Share important updates with members.",
  icon: "04",
},
{
  title: "Club Documents",
  description: "Access important club documents.",
  icon: "05",
},
{
  title: "Account Settings",
  description: "Manage your member account.",
  icon: "06",
},
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-white/10 bg-[#0b192a] p-6"
            >
              <span className="text-3xl">{item.icon}</span>
              <h3 className="mt-4 text-lg font-black">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {item.description}
              </p>
              <p className="mt-5 text-xs font-black text-yellow-400">
                COMING SOON
              </p>
            </div>
          ))}
        </div>

        <p className="mt-12 text-center text-xs text-slate-500">
          FIZI FC Members Portal
        </p>
      </section>
    </main>
  );
}


