"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const supabase = createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/confirm?next=/members/set-password`,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("If the account exists, a password reset email has been sent. Please check your inbox.");
    }

    setLoading(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-6 py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <img
            src="/fizi-logo.png"
            alt="FIZI FC Crest"
            className="mx-auto h-20 w-20 object-contain"
          />

          <p className="mt-6 text-sm font-black tracking-[0.3em] text-yellow-400">
            MEMBERS PORTAL
          </p>

          <h1 className="mt-3 text-4xl font-black text-white">
            RESET PASSWORD.
          </h1>

          <p className="mt-3 text-slate-400">
            Enter your registered email to receive a password reset link.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0b192a] p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-bold text-white">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="w-full rounded-md border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
              />
            </div>

            {message && (
              <p className="text-sm text-yellow-400">{message}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-yellow-400 px-5 py-4 text-sm font-black text-black hover:bg-yellow-300 disabled:opacity-50"
            >
              {loading ? "SENDING..." : "SEND RESET LINK"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <a
              href="/members/login"
              className="text-sm font-bold text-yellow-400 hover:text-yellow-300"
            >
              ← BACK TO LOGIN
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}