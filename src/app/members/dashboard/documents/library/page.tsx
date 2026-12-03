
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MemberDocumentLibrary from "./components/MemberDocumentLibrary";

export default async function MemberDocumentsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/members/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || !profile.is_active) {
    redirect("/members/login");
  }

  const { data: documents, error } = await supabase
    .from("club_documents")
    .select(
      "id, title, description, category, file_name, file_path, file_type, file_size, created_at"
    )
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
            FIZI FC Members Area
          </p>

          <h1 className="mt-3 text-3xl font-black uppercase md:text-4xl">
            Document Library
          </h1>

          <p className="mt-3 text-gray-400">
            Access important club documents, policies, forms and resources.
          </p>

          <p className="mt-4 text-sm font-semibold text-white">
            Welcome, {profile.full_name || "Member"}
          </p>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-red-300">
            Unable to load club documents: {error.message}
          </div>
        ) : (
          <MemberDocumentLibrary
            initialDocuments={documents || []}
          />
        )}
      </div>
    </main>
  );
}
