
"use client";

import { useState } from "react";

export default function AddMemberForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("player");
  const [team, setTeam] = useState("seniors");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, role, team }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Unable to send invitation.");
      } else {
        setMessage(result.message || "Invitation sent successfully.");
        setFullName("");
        setEmail("");
        setRole("player");
        setTeam("seniors");
      }
    } catch {
      setMessage("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="fullName" className="mb-2 block text-sm font-bold text-white">
          Full Name
        </label>
        <input
          id="fullName"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Enter member's full name"
          required
          className="w-full rounded-md border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
        />
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-bold text-white">
          Email Address
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter member's email"
          required
          className="w-full rounded-md border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
        />
      </div>

      <div>
        <label htmlFor="role" className="mb-2 block text-sm font-bold text-white">
          Member Role
        </label>
        <select
          id="role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full rounded-md border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
        >
          <option value="player">Player</option>
          <option value="coach">Coach</option>
          <option value="committee">Committee</option>
          <option value="administrator">Administrator</option>
        </select>
      </div>

      <div>
        <label htmlFor="team" className="mb-2 block text-sm font-bold text-white">
          Team Assignment
        </label>
        <select
          id="team"
          value={team}
          onChange={(e) => setTeam(e.target.value)}
          className="w-full rounded-md border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
        >
          <option value="seniors">Seniors</option>
          <option value="reserves">Reserves</option>
          <option value="committee">Committee</option>
        </select>
      </div>

      {message && (
        <p role="status" className="rounded-md bg-white/5 p-3 text-sm text-yellow-400">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-yellow-400 px-5 py-4 text-sm font-black text-black transition hover:bg-yellow-300 disabled:opacity-50"
      >
        {loading ? "SENDING INVITATION..." : "SEND MEMBER INVITATION"}
      </button>

      <p className="text-xs leading-5 text-slate-500">
        The member will receive an email invitation to set up their password.
        Only authorised administrators can send invitations.
      </p>
    </form>
  );
}
