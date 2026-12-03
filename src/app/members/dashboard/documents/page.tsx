
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DocumentManager from "./components/DocumentManager";

export default async function DocumentsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/members/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (
    !profile ||
    profile.role !== "administrator" ||
    !profile.is_active
  ) {
    redirect("/members/login");
  }

  const { data: documents, error } = await supabase
    .from("club_documents")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/members/dashboard"
          className="text-sm font-semibold text-yellow-400 hover:text-yellow-300"
        >
          ← BACK TO DASHBOARD
        </Link>

        <div className="mb-10 mt-8">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-yellow-400">
            Club Management
          </p>

          <h1 className="mt-3 text-3xl font-black uppercase md:text-4xl">
            Club Documents
          </h1>

          <p className="mt-3 text-gray-400">
            Upload and manage important FIZI FC documents and resources.
          </p>
        </div>

        {error ? (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-5 text-red-300">
            Unable to load documents: {error.message}
          </p>
        ) : (
          <DocumentManager
            initialDocuments={documents || []}
            userId={user.id}
          />
        )}
      </div>
    </main>
  );
}
