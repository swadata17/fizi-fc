
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Application = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  created_at: string;
  status: string;
};

export default function RegistrationDirectory({
  applications,
}: {
  applications: Application[];
}) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function deleteApplication(application: Application) {
    const confirmed = window.confirm(
      `PERMANENTLY DELETE THE APPLICATION FOR ${application.full_name}?\n\nThis will remove the application and its registration information. It will NOT delete an existing member account.`
    );

    if (!confirmed) return;

    setDeletingId(application.id);
    setMessage("");

    try {
      const response = await fetch("/api/admin/delete-application", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          applicationId: application.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error || "Unable to delete application.");
        return;
      }

      setMessage(result.message || "Application deleted successfully.");
      router.refresh();
    } catch {
      setMessage("A network error occurred. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      {message && (
        <p className="mt-4 text-sm text-yellow-400">{message}</p>
      )}

      {applications.length ? (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs text-slate-400">
              <tr>
                <th className="px-4 py-4">PLAYER NAME</th>
                <th className="px-4 py-4">EMAIL</th>
                <th className="px-4 py-4">PHONE</th>
                <th className="px-4 py-4">SUBMITTED</th>
                <th className="px-4 py-4">STATUS</th>
                <th className="px-4 py-4">ACTION</th>
              </tr>
            </thead>

            <tbody>
              {applications.map((app) => (
                <tr
                  key={app.id}
                  className="border-b border-white/5 hover:bg-white/5"
                >
                  <td className="px-4 py-5 font-bold">
                    <a
                      href={`/members/dashboard/registrations/${app.id}`}
                      className="text-yellow-400 hover:text-yellow-300 hover:underline"
                    >
                      {app.full_name}
                    </a>
                  </td>

                  <td className="px-4 py-5 text-slate-300">
                    {app.email}
                  </td>

                  <td className="px-4 py-5 text-slate-300">
                    {app.phone || "Not provided"}
                  </td>

                  <td className="px-4 py-5 text-slate-300">
                    {new Date(app.created_at).toLocaleDateString("en-AU")}
                  </td>

                  <td className="px-4 py-5">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        app.status === "pending"
                          ? "bg-yellow-400/10 text-yellow-400"
                          : app.status === "approved"
                          ? "bg-green-400/10 text-green-400"
                          : "bg-red-400/10 text-red-400"
                      }`}
                    >
                      {app.status.toUpperCase()}
                    </span>
                  </td>

                  <td className="px-4 py-5">
                    <button
                      type="button"
                      disabled={deletingId !== null}
                      onClick={() => deleteApplication(app)}
                      className="rounded-md border border-red-500/30 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {deletingId === app.id ? "DELETING..." : "DELETE"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="py-12 text-center">
          <p className="text-slate-400">
            No player registrations have been received yet.
          </p>
        </div>
      )}
    </>
  );
}
