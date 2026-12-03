
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function PasswordSettings() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handlePasswordChange(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setMessage("");
    setIsError(false);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage("Please complete all password fields.");
      setIsError(true);
      return;
    }

    if (newPassword.length < 8) {
      setMessage("Your new password must contain at least 8 characters.");
      setIsError(true);
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("Your new passwords do not match.");
      setIsError(true);
      return;
    }

    if (currentPassword === newPassword) {
      setMessage("Your new password must be different from your current password.");
      setIsError(true);
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user?.email) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });

      if (signInError) {
        throw new Error("Your current password is incorrect.");
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        throw new Error(updateError.message);
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setMessage("Your password has been updated successfully.");
      setIsError(false);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
      setIsError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6 rounded-xl border border-white/10 bg-[#0b192a] p-6">
      <h2 className="text-xl font-black">PASSWORD & SECURITY</h2>

      <p className="mt-2 text-sm text-slate-400">
        Change your password to keep your FIZI FC account secure.
      </p>

      <form onSubmit={handlePasswordChange} className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="currentPassword"
            className="mb-2 block text-xs font-bold text-slate-400"
          >
            CURRENT PASSWORD
          </label>

          <input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
            className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
          />
        </div>

        <div>
          <label
            htmlFor="newPassword"
            className="mb-2 block text-xs font-bold text-slate-400"
          >
            NEW PASSWORD
          </label>

          <input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            minLength={8}
            required
            className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
          />

          <p className="mt-2 text-xs text-slate-500">
            Use at least 8 characters.
          </p>
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-xs font-bold text-slate-400"
          >
            CONFIRM NEW PASSWORD
          </label>

          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            minLength={8}
            required
            className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
          />
        </div>

        {message && (
          <p
            role="status"
            aria-live="polite"
            className={`rounded-lg border p-3 text-sm ${
              isError
                ? "border-red-500/30 bg-red-500/10 text-red-300"
                : "border-green-500/30 bg-green-500/10 text-green-300"
            }`}
          >
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-yellow-400 px-6 py-3 text-sm font-black text-[#07111f] transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "UPDATING PASSWORD..." : "UPDATE PASSWORD"}
        </button>
      </form>
    </div>
  );
}
