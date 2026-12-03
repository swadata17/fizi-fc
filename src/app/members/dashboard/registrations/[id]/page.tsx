
import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { updateApplicationStatus } from "../actions";
import InvitePlayerForm from "../components/InvitePlayerForm";

export default async function ApplicationDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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

  const { data: app, error } = await supabase
    .from("player_applications")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !app) notFound();

  const details = [
    ["Full name", app.full_name],
    ["Date of birth", app.date_of_birth],
    ["Email", app.email],
    ["Mobile", app.phone],
    ["Residential address", app.residential_address],
    ["Emergency contact name", app.emergency_contact_name],
    ["Relationship", app.emergency_contact_relationship],
    ["Emergency contact phone", app.emergency_contact_phone],
    ["Parent/guardian email", app.guardian_email],
    ["Photography consent", app.photography_consent ? "Yes" : "No"],
    ["Policies acknowledged", app.policies_accepted ? "Yes" : "No"],
    ["Privacy consent", app.privacy_consent ? "Yes" : "No"],
    ["Application status", app.status?.toUpperCase()],
    [
      "Date submitted",
      new Date(app.created_at).toLocaleDateString("en-AU"),
    ],
    ["Administrator notes", app.admin_notes],
  ];

  return (
    <main className="min-h-screen bg-[#07111f] px-6 py-12 text-white">
      <div className="mx-auto max-w-4xl">
        <a
          href="/members/dashboard/registrations"
          className="text-sm font-bold text-yellow-400 hover:text-yellow-300"
        >
          ← BACK TO REGISTRATIONS
        </a>

        <div className="mt-8">
          <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
            FIZI FC ADMINISTRATION
          </p>
          <h1 className="mt-3 text-3xl font-black">
            {app.full_name}
          </h1>
          <p className="mt-2 text-slate-400">
            Player registration details
          </p>
        </div>

        <section className="mt-8 rounded-xl border border-white/10 bg-[#0b192a] p-6">
          <div className="grid gap-6 sm:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label}>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {label}
                </p>
                <p className="mt-2 break-words font-semibold">
                  {value || "Not provided"}
                </p>
              </div>
            ))}
          </div>
        </section>{app.status === "pending" && (
  <section className="mt-8 rounded-xl border border-white/10 bg-[#0b192a] p-6">
    <h2 className="text-xl font-black">REVIEW APPLICATION</h2>

    <form action={updateApplicationStatus} className="mt-6">
      <input type="hidden" name="application_id" value={app.id} />
      <input type="hidden" name="status" value="approved" />

      <label className="block text-sm font-bold text-slate-300">
        Administrator notes
      </label>
      <textarea
        name="admin_notes"
        rows={3}
        placeholder="Add any relevant notes..."
        className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-3 text-white"
      />

      <button
        type="submit"
        className="mt-5 rounded-lg bg-green-600 px-6 py-3 font-bold text-white hover:bg-green-500"
      >
        APPROVE APPLICATION
      </button>
    </form>

    <form action={updateApplicationStatus} className="mt-4">
      <input type="hidden" name="application_id" value={app.id} />
      <input type="hidden" name="status" value="rejected" />

      <label className="block text-sm font-bold text-slate-300">
        Rejection notes
      </label>
      <textarea
        name="admin_notes"
        rows={3}
        placeholder="Enter reason for rejection..."
        required
        className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-3 text-white"
      />

      <button
        type="submit"
        className="mt-4 rounded-lg bg-red-600 px-6 py-3 font-bold text-white hover:bg-red-500"
      >
        REJECT APPLICATION
      </button>
    </form>
  </section>
)}
{app.status === "approved" && !app.invited_user_id && (
  <InvitePlayerForm
    applicationId={app.id}
    fullName={app.full_name}
    email={app.email}
  />
)}

{app.invited_user_id && (
  <section className="mt-8 rounded-xl border border-green-500/20 bg-[#0b192a] p-6">
    <h2 className="text-xl font-black text-green-400">
      EXISTING ACCOUNT LINKED
    </h2>

    <p className="mt-3 text-sm text-slate-300">
      This registration is linked to an existing FIZI FC member account.
    </p>

    {app.invitation_sent_at && (
      <p className="mt-2 text-sm text-slate-400">
        Invitation sent:{" "}
        {new Date(app.invitation_sent_at).toLocaleDateString("en-AU")}
      </p>
    )}
  </section>
)}
        <p className="mt-8 text-center text-xs text-slate-500">
          FIZI FC — ONE CLUB. ONE FAMILY.
        </p>
      </div>
    </main>
  );
}
