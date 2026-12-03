
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";
import PasswordSettings from "./components/PasswordSettings";

export default async function AccountSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await connection();

  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/members/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, team, is_active")
    .eq("id", user.id)
    .single();

  if (error || !profile || !profile.is_active) {
    redirect("/members/login");
  }

  async function updatePersonalInformation(formData: FormData) {
    "use server";

    const fullName = String(formData.get("full_name") || "").trim();

    if (!fullName || fullName.length > 100) {
      redirect("/members/dashboard/settings?error=invalid-name");
    }

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/members/login");
    }

    const { data: currentProfile } = await supabase
      .from("profiles")
      .select("id, is_active")
      .eq("id", user.id)
      .single();

    if (!currentProfile || !currentProfile.is_active) {
      redirect("/members/login");
    }

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName })
      .eq("id", user.id);

    if (error) {
      redirect("/members/dashboard/settings?error=update-failed");
    }

    redirect("/members/dashboard/settings?success=updated");
  }

  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <header className="border-b border-white/10 bg-[#0b192a] px-8 py-5">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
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
            ACCOUNT SETTINGS
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-8 py-12">
        <Link
          href="/members/dashboard"
          className="text-sm font-bold text-yellow-400 hover:text-yellow-300"
        >
          ← BACK TO DASHBOARD
        </Link>

        <p className="mt-8 text-sm font-black tracking-[0.3em] text-yellow-400">
          MEMBER ACCOUNT
        </p>

        <h1 className="mt-3 text-4xl font-black">
          ACCOUNT SETTINGS
        </h1>

        <p className="mt-3 text-slate-400">
          Manage your personal information and account security.
        </p>

        {params.success === "updated" && (
          <div
            role="status"
            className="mt-6 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300"
          >
            Your personal information has been updated successfully.
          </div>
        )}

        {params.error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
          >
            {params.error === "invalid-name"
              ? "Please enter a valid name of no more than 100 characters."
              : "We couldn't update your information. Please try again."}
          </div>
        )}

        <div className="mt-8 rounded-xl border border-white/10 bg-[#0b192a] p-6">
          <h2 className="text-xl font-black">
            PERSONAL INFORMATION
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Update the name associated with your FIZI FC member account.
          </p>

          <form action={updatePersonalInformation} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="full_name"
                className="mb-2 block text-xs font-bold text-slate-400"
              >
                FULL NAME
              </label>

              <input
                id="full_name"
                name="full_name"
                type="text"
                defaultValue={profile.full_name || ""}
                required
                maxLength={100}
                className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-xs font-bold text-slate-400"
              >
                EMAIL ADDRESS
              </label>

              <input
                id="email"
                type="email"
                value={profile.email || user.email || ""}
                readOnly
                className="w-full cursor-not-allowed rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-slate-400"
              />

              <p className="mt-2 text-xs text-slate-500">
                Email address changes require a separate verification process.
              </p>
            </div>

            <button
              type="submit"
              className="rounded-lg bg-yellow-400 px-6 py-3 text-sm font-black text-[#07111f] transition hover:bg-yellow-300"
            >
              SAVE CHANGES
            </button>
          </form>
        </div>

        <div className="mt-6 rounded-xl border border-white/10 bg-[#0b192a] p-6">
          <h2 className="text-xl font-black">
            ACCOUNT INFORMATION
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Your club membership details. These fields can only be changed by
            an authorised club administrator.
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">MEMBER ROLE</p>
              <p className="mt-2 font-bold capitalize">
                {profile.role}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">TEAM</p>
              <p className="mt-2 font-bold capitalize">
                {profile.team || "Not assigned"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">ACCOUNT STATUS</p>
              <p className="mt-2 font-bold text-green-400">
                ACTIVE
              </p>
            </div>
          </div>
        </div>

        <PasswordSettings />

        <p className="mt-12 text-center text-xs text-slate-500">
          FIZI FC Members Portal
        </p>
      </section>
    </main>
  );
}
