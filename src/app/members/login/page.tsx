
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function MembersLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage("Incorrect email or password. Please try again.");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("is_active")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile?.is_active) {
        await supabase.auth.signOut();
        setMessage("Your account is inactive or could not be verified. Please contact the club administrator.");
        return;
      }

      window.location.href = "/members/dashboard";
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-6 py-16">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <a href="/" className="inline-flex items-center gap-3">
            <img
              src="/fizi-logo.png"
              alt="FIZI FC Crest"
              className="h-16 w-16 object-contain"
            />
            <span className="text-3xl font-black text-white">
              FIZI <span className="text-yellow-400">FC.</span>
            </span>
          </a>

          <p className="mt-6 text-sm font-black tracking-[0.3em] text-yellow-400">
            MEMBERS PORTAL
          </p>

          <h1 className="mt-3 text-4xl font-black text-white">
            WELCOME BACK.
          </h1>

          <p className="mt-3 text-slate-400">
            Sign in to access your FIZI FC account.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0b192a] p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-bold text-white">
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="w-full rounded-md border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-yellow-400"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-bold text-white">
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full rounded-md border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-yellow-400"
              />

              <div className="mt-2 text-right">
                <a
                  href="/members/forgot-password"
                  className="text-sm font-bold text-yellow-400 hover:text-yellow-300"
                >
                  Forgot Password?
                </a>
              </div>
            </div>

            {message && (
              <p role="alert" className="text-sm text-yellow-400">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-yellow-400 px-5 py-4 text-sm font-black text-black transition hover:bg-yellow-300 disabled:opacity-50"
            >
              {loading ? "SIGNING IN..." : "SIGN IN"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs leading-6 text-slate-500">
            Access is intended for authorised FIZI FC players, coaches and staff.
          </p>
        </div>

        <div className="mt-8 text-center">
          <a href="/" className="text-sm font-bold text-yellow-400 hover:text-yellow-300">
            ← BACK TO FIZI FC WEBSITE
          </a>
        </div>
      </div>
    </main>
  );
}
