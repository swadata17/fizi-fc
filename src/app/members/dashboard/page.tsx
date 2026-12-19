
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";

export default async function MembersDashboard() {
  await connection();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/members/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, email, role, team, is_active")
    .eq("id", user.id)
    .single();

  if (error || !profile || !profile.is_active) {
    redirect("/members/login");
  }

  const managementCards = [
    {
      title: "Member Management",
      description: "Manage player, coach and committee accounts.",
      icon: "01",
      href: "/members/dashboard/members",
      available: true,
    },
    {
      title: "Squad Management",
      description: "Manage Seniors and Reserves squads.",
      icon: "02",
      href: "/members/dashboard/squads",
      available: true,
    },
    {
      title: "Fixtures & Results",
      description: "Manage upcoming matches and results.",
      icon: "03",
      href: "/members/dashboard/fixtures",
      available: true,
    },
    {
      title: "Club Announcements",
      description: "Create and publish important club updates.",
      icon: "04",
      href: "/members/dashboard/announcements",
      available: true,
    },
    {
      title: "Media Centre",
      description:
        "Create articles, publish match reports and manage Instagram updates.",
      icon: "05",
      href: "/members/dashboard/media",
      available: true,
    },
    {
      title: "Club Documents",
      description: "Upload and manage important club documents.",
      icon: "06",
      href: "/members/dashboard/documents",
      available: true,
    },
    {
      title: "Account Settings",
      description: "Manage your member account.",
      icon: "07",
      href: "/members/dashboard/settings",
      available: true,
    },
    {
      title: "Player Registrations",
      description:
        "Review new player applications, approve registrations and manage pending applicants.",
      icon: "08",
      href: "/members/dashboard/registrations",
      available: true,
    },
  ];

  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <header className="border-b border-white/10 bg-[#0b192a] px-8 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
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
            MEMBERS PORTAL
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-8 py-12">
        <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
          FIZI FC MEMBERS AREA
        </p>

        <h1 className="mt-3 text-4xl font-black">
          WELCOME, {profile.full_name || "MEMBER"}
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
              <p className="mt-1 font-bold capitalize">{profile.role}</p>
            </div>

            <div>
              <p className="text-xs text-slate-500">TEAM</p>
              <p className="mt-1 font-bold capitalize">
                {profile.team || "Not assigned"}
              </p>
            </div>
          </div>
        </div>

        {/* MEMBER RESOURCES - AVAILABLE TO ALL ACTIVE MEMBERS */}
        <h2 className="mt-12 text-2xl font-black">
          MEMBER RESOURCES
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Access important club documents, policies and resources.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/members/dashboard/documents/library"
            className="rounded-xl border border-yellow-400/30 bg-[#0b192a] p-6 transition hover:border-yellow-400 hover:bg-[#102238]"
          >
            <span className="text-3xl">📁</span>

            <h3 className="mt-4 text-lg font-black">
              Document Library
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Access club policies, forms, guidelines and other important documents.
            </p>

            <p className="mt-5 text-xs font-black text-yellow-400">
              OPEN DOCUMENT LIBRARY →
            </p>
          </Link>
        </div>

        {/* ADMINISTRATOR-ONLY CLUB MANAGEMENT */}
        {profile.role === "administrator" && (
          <>
            <h2 className="mt-12 text-2xl font-black">
              CLUB MANAGEMENT
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {managementCards.map((item) => {
                const cardContent = (
                  <>
                    <span className="text-3xl">{item.icon}</span>

                    <h3 className="mt-4 text-lg font-black">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-400">
                      {item.description}
                    </p>

                    <p className="mt-5 text-xs font-black text-yellow-400">
                      {item.available ? "OPEN SECTION →" : "COMING SOON"}
                    </p>
                  </>
                );

                return item.available ? (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="rounded-xl border border-white/10 bg-[#0b192a] p-6 transition hover:border-yellow-400/60 hover:bg-[#102238]"
                  >
                    {cardContent}
                  </Link>
                ) : (
                  <div
                    key={item.title}
                    className="rounded-xl border border-white/10 bg-[#0b192a] p-6 opacity-70"
                  >
                    {cardContent}
                  </div>
                );
              })}
            </div>
          </>
        )}

        <p className="mt-12 text-center text-xs text-slate-500">
          FIZI FC Members Portal
        </p>
      </section>
    </main>
  );
}
