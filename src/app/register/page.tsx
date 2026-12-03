
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    date_of_birth: "",
    email: "",
    phone: "",
    residential_address: "",
    emergency_contact_name: "",
    emergency_contact_relationship: "",
    emergency_contact_phone: "",
    guardian_email: "",
    photography_consent: false,
    policies_accepted: false,
    privacy_consent: false,
  });

  function updateField(field: string, value: string | boolean) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage("");
    setSuccess(false);
    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("player_applications")
        .insert({
          ...form,
          status: "pending",
        });

      if (error) throw error;

      setSuccess(true);
      setMessage(
        "Your registration has been submitted successfully. FIZI FC will review your application."
      );

      setForm({
        full_name: "",
        date_of_birth: "",
        email: "",
        phone: "",
        residential_address: "",
        emergency_contact_name: "",
        emergency_contact_relationship: "",
        emergency_contact_phone: "",
        guardian_email: "",
        photography_consent: false,
        policies_accepted: false,
        privacy_consent: false,
      });
} catch (error) {
  console.error("REGISTRATION ERROR:", error);

  setMessage(
    error instanceof Error
      ? error.message
      : JSON.stringify(error)
  );
} finally {
  setLoading(false);
}
}

  const inputClass =
    "w-full rounded-md border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400";

  const labelClass =
    "mb-2 block text-sm font-bold text-white";

  return (
    <main className="min-h-screen bg-[#07111f] px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">

        <div className="mb-10 text-center">
          <a href="/">
            <img
              src="/fizi-logo.png"
              alt="FIZI FC Crest"
              className="mx-auto h-20 w-20 object-contain"
            />
          </a>

          <p className="mt-5 text-sm font-black tracking-[0.3em] text-yellow-400">
            FIZI FC
          </p>

          <h1 className="mt-3 text-4xl font-black">
            PLAYER REGISTRATION
          </h1>

          <p className="mt-3 text-slate-400">
            Register your interest in joining FIZI FC.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 rounded-xl border border-white/10 bg-[#0b192a] p-6 md:p-10"
        >

          {/* PERSONAL DETAILS */}
          <section>
            <h2 className="mb-5 text-xl font-black text-yellow-400">
              01. PERSONAL DETAILS
            </h2>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className={labelClass}>Full Name *</label>
                <input
                  className={inputClass}
                  required
                  value={form.full_name}
                  onChange={(e) =>
                    updateField("full_name", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Date of Birth *</label>
                <input
                  type="date"
                  className={inputClass}
                  required
                  value={form.date_of_birth}
                  onChange={(e) =>
                    updateField("date_of_birth", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Email Address *</label>
                <input
                  type="email"
                  className={inputClass}
                  required
                  value={form.email}
                  onChange={(e) =>
                    updateField("email", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Mobile Number *</label>
                <input
                  type="tel"
                  className={inputClass}
                  required
                  value={form.phone}
                  onChange={(e) =>
                    updateField("phone", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>Residential Address *</label>
                <input
                  className={inputClass}
                  required
                  value={form.residential_address}
                  onChange={(e) =>
                    updateField("residential_address", e.target.value)
                  }
                />
              </div>
            </div>
          </section>

          {/* PARENT / GUARDIAN */}
          <section>
            <h2 className="mb-2 text-xl font-black text-yellow-400">
              02. EMERGENCY CONTACT / PARENT OR GUARDIAN
            </h2>

            <p className="mb-5 text-sm text-slate-400">
              Please provide the contact details of your parent or guardian.
            </p>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Parent/Guardian Full Name *
                </label>
                <input
                  className={inputClass}
                  required
                  value={form.emergency_contact_name}
                  onChange={(e) =>
                    updateField("emergency_contact_name", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>
                  Relationship to Player *
                </label>
                <input
                  className={inputClass}
                  required
                  value={form.emergency_contact_relationship}
                  onChange={(e) =>
                    updateField("emergency_contact_relationship", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>
                  Parent/Guardian Phone *
                </label>
                <input
                  type="tel"
                  className={inputClass}
                  required
                  value={form.emergency_contact_phone}
                  onChange={(e) =>
                    updateField("emergency_contact_phone", e.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>
                  Parent/Guardian Email Address *
                </label>
                <input
                  type="email"
                  className={inputClass}
                  required
                  value={form.guardian_email}
                  onChange={(e) =>
                    updateField("guardian_email", e.target.value)
                  }
                />
              </div>
            </div>
          </section>

          {/* CONSENT */}
          <section>
            <h2 className="mb-5 text-xl font-black text-yellow-400">
              03. DECLARATIONS & CONSENT
            </h2>

            <div className="space-y-5 text-sm text-slate-300">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 accent-yellow-400"
                  checked={form.photography_consent}
                  onChange={(e) =>
                    updateField("photography_consent", e.target.checked)
                  }
                />
                <span>
                I acknowledge and consent to FIZI FC collecting, using, storing and, where necessary, disclosing my personal information to the relevant football governing bodies, including the league, Football South Australia and Football Australia, for purposes relating to player registration, competition administration, eligibility verification, insurance, communication and the management of club activities. I understand that my personal information will be handled in accordance with applicable privacy requirements and the relevant privacy policies. *
                </span>
              </label>

              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  required
                  className="mt-1 accent-yellow-400"
                  checked={form.policies_accepted}
                  onChange={(e) =>
                    updateField("policies_accepted", e.target.checked)
                  }
                />
                <span>
                  I confirm that the information provided is accurate and agree to comply with FIZI FC club policies. *
                </span>
              </label>

            </div>
          </section>

          {message && (
            <div
              className={`rounded-md p-4 text-sm ${
                success
                  ? "bg-green-500/10 text-green-400"
                  : "bg-red-500/10 text-red-400"
              }`}
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-yellow-400 px-5 py-4 text-sm font-black text-black transition hover:bg-yellow-300 disabled:opacity-50"
          >
            {loading ? "SUBMITTING..." : "SUBMIT REGISTRATION"}
          </button>

          <p className="text-center text-xs text-slate-500">
            FIZI FC — ONE CLUB. ONE FAMILY.
          </p>
        </form>
      </div>
    </main>
  );
}
