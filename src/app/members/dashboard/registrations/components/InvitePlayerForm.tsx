
"use client";

import { useState } from "react";

export default function InvitePlayerForm({
  applicationId,
  fullName,
  email,
}: {
  applicationId: string;
  fullName: string;
  email: string;
}) {
  const [team, setTeam] = useState("seniors");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [linked, setLinked] = useState(false);

  async function handleInvite() {
    if (
      !window.confirm(
        `Send a player invitation to ${fullName} at ${email}?`
      )
    ) {
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId,
          role: "player",
          team,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Unable to send invitation.");
      } else {
       setMessage(result.message || "Player account processed successfully.");
setLinked(result.linked === true);
setSent(true);
      }
    } catch {
      setMessage("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-8 rounded-xl border border-white/10 bg-[#0b192a] p-6">
      <h2 className="text-xl font-black">PLAYER ACCOUNT INVITATION</h2>

      <p className="mt-3 text-sm text-slate-400">
        Invite {fullName} to access the FIZI FC members portal.
      </p>

      <p className="mt-2 text-sm text-slate-300">
        Email: {email}
      </p>

      <label
        htmlFor="team"
        className="mt-6 block text-sm font-bold text-slate-300"
      >
        Assign player to
      </label>

      <select
        id="team"
        value={team}
        onChange={(e) => setTeam(e.target.value)}
        disabled={loading || sent}
        className="mt-2 w-full rounded-lg border border-white/10 bg-[#07111f] p-3 text-white"
      >
        <option value="seniors">Seniors</option>
        <option value="reserves">Reserves</option>
      </select>

      {message && (
        <p className="mt-4 rounded-lg bg-white/5 p-3 text-sm text-yellow-400">
          {message}
        </p>
      )}

      <button
        type="button"
        onClick={handleInvite}
        disabled={loading || sent}
        className="mt-5 rounded-lg bg-yellow-400 px-6 py-3 font-black text-black hover:bg-yellow-300 disabled:opacity-50"
      >
{loading
  ? "PROCESSING..."
  : sent
  ? linked
    ? "EXISTING ACCOUNT LINKED"
    : "INVITATION SENT"
  : "INVITE PLAYER"}
      </button>
    </section>
  );
}
