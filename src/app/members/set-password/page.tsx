
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    async function checkSession() {
      const supabase = createClient();

      try {
        const hash = window.location.hash.substring(1);
        const params = new URLSearchParams(hash);

        const accessToken = params.get("access_token");
        const refreshToken = params.get("refresh_token");
        const tokenType = params.get("type");
        const urlError = params.get("error_description");

        if (urlError) {
          setMessage(decodeURIComponent(urlError.replace(/\+/g, " ")));
          setCheckingSession(false);
          return;
        }

        if (accessToken && refreshToken) {
          if (
            tokenType !== "recovery" &&
            tokenType !== "invite" &&
            tokenType !== "signup"
          ) {
            setMessage("This is not a valid account setup link.");
            setCheckingSession(false);
            return;
          }

          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) {
            setMessage("Authentication failed: " + error.message);
            setCheckingSession(false);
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
          setMessage(
            "Your invitation link is invalid or has expired. Please contact FIZI FC."
          );
          setCheckingSession(false);
          return;
        }

        setAuthenticated(true);
        setMessage("Account verified: " + data.user.email);
      } catch {
        setMessage("Unable to verify your account. Please try again.");
      } finally {
        setCheckingSession(false);
      }
    }

    checkSession();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!authenticated) {
      setMessage("Please use a valid invitation link first.");
      return;
    }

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
          {checkingSession ? (
            <p className="text-center text-slate-300">
              Verifying your invitation...
            </p>
          ) : (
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
                  disabled={!authenticated || loading}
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
                  disabled={!authenticated || loading}
                  className="w-full rounded-md border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
                />
              </div>

              {message && (
                <p
                  className={`text-sm ${
                    authenticated ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || !authenticated}
                className="w-full rounded-md bg-yellow-400 px-5 py-4 text-sm font-black text-black transition hover:bg-yellow-300 disabled:opacity-50"
              >
                {loading ? "SAVING..." : "CREATE PASSWORD"}
              </button>
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          FIZI FC — ONE CLUB. ONE FAMILY.
        </p>
      </div>
    </main>
  );
}
