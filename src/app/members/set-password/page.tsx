"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
useEffect(() => {
  async function checkSession() {
    const supabase = createClient();

    const hash = window.location.hash.substring(1);
    const params = new URLSearchParams(hash);

    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");
    const tokenType = params.get("type");

    if (accessToken && refreshToken) {
      if (tokenType !== "recovery") {
        setMessage("This link is not a valid password recovery link.");
        return;
      }

      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (error) {
        setMessage("Authentication failed: " + error.message);
        return;
      }

      window.history.replaceState(
        null,
        "",
        window.location.pathname
      );
    }

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      setMessage("No valid member session found. Please use a valid account link.");
      return;
    }

    setMessage("Authenticated account: " + data.user.email);
  }

  checkSession();
}, []);
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    setLoading(true);

    const supabase = createClient();

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    window.location.href = "/members/login?password=updated";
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
            SET YOUR PASSWORD.
          </h1>

          <p className="mt-3 text-slate-400">
            Create a password for your FIZI FC account.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0b192a] p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-bold text-white">
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                required
                minLength={8}
                className="w-full rounded-md border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-white">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Enter your password again"
                required
                className="w-full rounded-md border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
              />
            </div>

            {message && (
              <p className="text-sm text-red-400">{message}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-yellow-400 px-5 py-4 text-sm font-black text-black transition hover:bg-yellow-300 disabled:opacity-50"
            >
              {loading ? "SAVING..." : "CREATE PASSWORD"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          FIZI FC — ONE CLUB. ONE FAMILY.
        </p>
      </div>
    </main>
  );
}