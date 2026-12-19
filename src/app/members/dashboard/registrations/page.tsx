
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import RegistrationDirectory from "./RegistrationDirectory";

export default async function RegistrationsPage() {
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

  if (
    !profile ||
    profile.role !== "administrator" ||
    !profile.is_active
  ) {
    redirect("/members/dashboard");
  }

  const { data: applications, error } = await supabase
    .from("player_applications")
    .select("*")
    .order("created_at", { ascending: false });

  const allApplications = applications || [];

  const pending = allApplications.filter(
    (app) => app.status === "pending"
  );

  const approved = allApplications.filter(
    (app) => app.status === "approved"
  );

  const rejected = allApplications.filter(
    (app) => app.status === "rejected"
  );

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
            PLAYER REGISTRATIONS
          </h1>

          <p className="mt-3 text-slate-400">
            Review and manage player registration applications.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#0b192a] p-6">
            <p className="text-sm text-slate-400">
              PENDING APPLICATIONS
            </p>
            <p className="mt-3 text-4xl font-black text-yellow-400">
              {pending.length}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0b192a] p-6">
            <p className="text-sm text-slate-400">
              APPROVED APPLICATIONS
            </p>
            <p className="mt-3 text-4xl font-black text-green-400">
              {approved.length}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0b192a] p-6">
            <p className="text-sm text-slate-400">
              REJECTED APPLICATIONS
            </p>
            <p className="mt-3 text-4xl font-black text-red-400">
              {rejected.length}
            </p>
          </div>
        </div>

        <section className="mt-10 rounded-xl border border-white/10 bg-[#0b192a] p-6">
          <h2 className="text-xl font-black">ALL APPLICATIONS</h2>

          {error ? (
            <p className="mt-6 text-red-400">
              Unable to retrieve applications: {error.message}
            </p>
          ) : (
            <RegistrationDirectory applications={allApplications} />
          )}
        </section>

        <p className="mt-10 text-center text-xs text-slate-500">
          FIZI FC — ONE CLUB. ONE FAMILY.
        </p>
      </div>
    </main>
  );
}
