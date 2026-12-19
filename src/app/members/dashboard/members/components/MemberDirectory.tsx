
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Member = {
  id: string;
  full_name: string | null;
  email: string;
  role: string;
  team: string | null;
  is_active: boolean;
  created_at: string;
};

export default function MemberDirectory({
  members,
  currentUserId,
}: {
  members: Member[];
  currentUserId: string;
}) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [teamFilter, setTeamFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const searchMatch =
        (member.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
        member.email.toLowerCase().includes(search.toLowerCase());

      const roleMatch =
        roleFilter === "all" || member.role === roleFilter;

      const teamMatch =
        teamFilter === "all" || member.team === teamFilter;

      const statusMatch =
        statusFilter === "all" ||
        (statusFilter === "active" && member.is_active) ||
        (statusFilter === "inactive" && !member.is_active);

      return searchMatch && roleMatch && teamMatch && statusMatch;
    });
  }, [members, search, roleFilter, teamFilter, statusFilter]);

  function resetFilters() {
    setSearch("");
    setRoleFilter("all");
    setTeamFilter("all");
    setStatusFilter("all");
  }

  async function deleteMember(member: Member) {
    const name = member.full_name || member.email;

    const confirmed = window.confirm(
      `PERMANENTLY DELETE ${name}?\n\nThis will remove their Supabase login account and member profile. This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(member.id);
    setMessage("");

    try {
      const response = await fetch("/api/admin/delete-member", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ memberId: member.id }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Unable to delete member.");
        return;
      }

      setMessage(result.message || "Member deleted successfully.");
      router.refresh();
    } catch {
      setMessage("A network error occurred. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mt-10 overflow-hidden rounded-xl border border-white/10 bg-[#0b192a]">
      <div className="border-b border-white/10 p-6">
        <h2 className="text-xl font-black">MEMBER DIRECTORY</h2>

        <p className="mt-2 text-sm text-slate-400">
          Search and filter registered FIZI FC accounts.
        </p>

        {message && (
          <p className="mt-4 text-sm text-yellow-400">{message}</p>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-sm text-white outline-none focus:border-yellow-400"
          />

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-sm text-white outline-none focus:border-yellow-400"
          >
            <option value="all">All Roles</option>
            <option value="player">Players</option>
            <option value="coach">Coaches</option>
            <option value="committee">Committee</option>
            <option value="administrator">Administrators</option>
          </select>

          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-sm text-white outline-none focus:border-yellow-400"
          >
            <option value="all">All Teams</option>
            <option value="seniors">Seniors</option>
            <option value="reserves">Reserves</option>
            <option value="committee">Committee</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-sm text-white outline-none focus:border-yellow-400"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-400">
            Showing{" "}
            <span className="font-bold text-white">
              {filteredMembers.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-white">{members.length}</span>{" "}
            members
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="text-sm font-bold text-yellow-400 hover:text-yellow-300"
          >
            RESET FILTERS
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#102238] text-xs text-slate-400">
            <tr>
              <th className="px-6 py-4">MEMBER</th>
              <th className="px-6 py-4">ROLE</th>
              <th className="px-6 py-4">TEAM</th>
              <th className="px-6 py-4">STATUS</th>
              <th className="px-6 py-4">ACTION</th>
            </tr>
          </thead>

          <tbody>
            {filteredMembers.map((member) => (
              <tr key={member.id} className="border-t border-white/10">
                <td className="px-6 py-5">
                  <Link
                    href={`/members/dashboard/members/${member.id}`}
                    className="font-bold text-white hover:text-yellow-400"
                  >
                    {member.full_name || "Unnamed member"}
                  </Link>

                  <p className="mt-1 text-xs text-slate-400">
                    {member.email}
                  </p>
                </td>

                <td className="px-6 py-5 capitalize">{member.role}</td>

                <td className="px-6 py-5 capitalize">
                  {member.team || "Unassigned"}
                </td>

                <td className="px-6 py-5">
                  <span
                    className={
                      member.is_active
                        ? "rounded-full bg-green-500/10 px-3 py-1 text-xs font-bold text-green-400"
                        : "rounded-full bg-red-500/10 px-3 py-1 text-xs font-bold text-red-400"
                    }
                  >
                    {member.is_active ? "ACTIVE" : "INACTIVE"}
                  </span>
                </td>

                <td className="px-6 py-5">
                  {member.id === currentUserId ? (
                    <span className="text-xs text-slate-500">
                      YOUR ACCOUNT
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={deletingId !== null}
                      onClick={() => deleteMember(member)}
                      className="rounded-md border border-red-500/30 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {deletingId === member.id ? "DELETING..." : "DELETE"}
                    </button>
                  )}
                </td>
              </tr>
            ))}

            {filteredMembers.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-12 text-center text-slate-400"
                >
                  No members match your search or filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
