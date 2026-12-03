
"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type ClubDocument = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  file_name: string;
  file_path: string;
  file_type: string | null;
  file_size: number | null;
  created_at: string;
};

const categories = [
  "Club Policies",
  "Codes of Conduct",
  "Player Registration",
  "Training Schedules",
  "Meeting Minutes",
  "Club Forms",
  "Other Documents",
];

export default function MemberDocumentLibrary({
  initialDocuments,
}: {
  initialDocuments: ClubDocument[];
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const supabase = createClient();

  const filteredDocuments = useMemo(() => {
    return initialDocuments.filter((document) => {
      const matchesCategory =
        category === "All" || document.category === category;

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        document.title.toLowerCase().includes(searchText) ||
        (document.description || "").toLowerCase().includes(searchText) ||
        document.file_name.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [initialDocuments, search, category]);

  async function handleDownload(document: ClubDocument) {
    setError("");
    setDownloadingId(document.id);

    try {
      const { data, error: downloadError } = await supabase.storage
        .from("club-documents")
        .createSignedUrl(document.file_path, 60);

      if (downloadError || !data?.signedUrl) {
        throw new Error(
          downloadError?.message || "Unable to generate download link."
        );
      }

      const link = window.document.createElement("a");
      link.href = data.signedUrl;
      link.download = document.file_name;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      window.document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to download this document."
      );
    } finally {
      setDownloadingId(null);
    }
  }

  function formatFileSize(size: number | null) {
    if (!size) return "Unknown size";

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }

  return (
    <div>
      {/* SEARCH AND FILTERS */}
      <section className="mb-8 rounded-xl border border-white/10 bg-[#0b192a] p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-300">
              Search Documents
            </label>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title or description..."
              className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-300">
              Filter by Category
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
            >
              <option value="All">All Categories</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
          <p className="text-sm text-gray-400">
            Showing{" "}
            <span className="font-bold text-white">
              {filteredDocuments.length}
            </span>{" "}
            of {initialDocuments.length} documents
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("All");
            }}
            className="text-xs font-black uppercase tracking-wider text-yellow-400 hover:text-yellow-300"
          >
            CLEAR FILTERS
          </button>
        </div>
      </section>

      {error && (
        <p className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </p>
      )}

      {/* DOCUMENT LIST */}
      {filteredDocuments.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#0b192a] p-10 text-center">
          <h2 className="text-xl font-black">
            {initialDocuments.length === 0
              ? "No documents available"
              : "No matching documents"}
          </h2>

          <p className="mt-3 text-sm text-gray-400">
            {initialDocuments.length === 0
              ? "The club has not uploaded any documents yet."
              : "Try another search term or category."}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredDocuments.map((document) => (
            <article
              key={document.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0b192a] p-6 transition hover:border-yellow-400/50"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-full bg-yellow-400/10 px-3 py-1 text-xs font-bold text-yellow-400">
                    {document.category}
                  </span>

                  <span className="text-xs text-gray-500">
                    {new Date(document.created_at).toLocaleDateString(
                      "en-AU"
                    )}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-black">
                  {document.title}
                </h3>

                {document.description && (
                  <p className="mt-3 text-sm leading-6 text-gray-400">
                    {document.description}
                  </p>
                )}

                <div className="mt-5 border-t border-white/10 pt-4">
                  <p className="break-all text-xs text-gray-500">
                    {document.file_name}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    {formatFileSize(document.file_size)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDownload(document)}
                disabled={downloadingId !== null}
                className="mt-6 w-full rounded-lg bg-yellow-400 px-5 py-3 text-sm font-black text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {downloadingId === document.id
                  ? "PREPARING DOWNLOAD..."
                  : "DOWNLOAD DOCUMENT ↓"}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
