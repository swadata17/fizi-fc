
"use client";

import { useState } from "react";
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

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const allowedExtensions = [
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "png",
  "jpg",
  "jpeg",
];

export default function DocumentManager({
  initialDocuments,
  userId,
}: {
  initialDocuments: ClubDocument[];
  userId: string;
}) {
  const [documents, setDocuments] = useState(initialDocuments);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  const supabase = createClient();

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!title.trim() || !file) {
      setError("Please enter a document title and select a file.");
      return;
    }

    const extension = file.name.split(".").pop()?.toLowerCase() || "";

    if (!allowedExtensions.includes(extension)) {
      setError("Unsupported file type. Please select an approved document format.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("The maximum file size is 10 MB.");
      return;
    }

    setUploading(true);

    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `${crypto.randomUUID()}/${safeFileName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from("club-documents")
        .upload(filePath, file, {
          upsert: false,
          contentType: file.type || "application/octet-stream",
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data: insertedDocument, error: insertError } = await supabase
        .from("club_documents")
        .insert({
          title: title.trim(),
          description: description.trim() || null,
          category,
          file_name: file.name,
          file_path: filePath,
          file_type: file.type || null,
          file_size: file.size,
          uploaded_by: userId,
        })
        .select()
        .single();

      if (insertError) {
        await supabase.storage
          .from("club-documents")
          .remove([filePath]);

        throw new Error(insertError.message);
      }

      setDocuments((previous) => [
        insertedDocument as ClubDocument,
        ...previous,
      ]);

      setTitle("");
      setDescription("");
      setCategory(categories[0]);
      setFile(null);

      const fileInput = document.getElementById(
        "document-file"
      ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
      }

      setMessage("Document uploaded successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to upload document."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload(document: ClubDocument) {
    setError("");
    setMessage("");

    const { data, error: downloadError } = await supabase.storage
      .from("club-documents")
      .createSignedUrl(document.file_path, 60);

    if (downloadError || !data?.signedUrl) {
      setError(downloadError?.message || "Unable to download document.");
      return;
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function handleDelete(document: ClubDocument) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${document.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error: storageError } = await supabase.storage
      .from("club-documents")
      .remove([document.file_path]);

    if (storageError) {
      setError(storageError.message);
      return;
    }

    const { error: databaseError } = await supabase
      .from("club_documents")
      .delete()
      .eq("id", document.id);

    if (databaseError) {
      setError(
        "The file was removed, but its database record could not be deleted: " +
          databaseError.message
      );
      return;
    }

    setDocuments((previous) =>
      previous.filter((item) => item.id !== document.id)
    );

    setMessage("Document deleted successfully.");
  }

  const filteredDocuments =
    filter === "All"
      ? documents
      : documents.filter((document) => document.category === filter);

  function formatFileSize(size: number | null) {
    if (!size) return "Unknown size";
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }

  return (
    <div>
      {message && (
        <p className="mb-6 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-400">
          {message}
        </p>
      )}

      {error && (
        <p className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </p>
      )}

      {/* UPLOAD DOCUMENT */}
      <section className="mb-12 rounded-xl border border-white/10 bg-[#0d1b2b] p-6">
        <h2 className="mb-6 text-xl font-black uppercase">
          Upload New Document
        </h2>

        <form onSubmit={handleUpload} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-300">
              Document Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={150}
              placeholder="Enter document title"
              className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-300">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Briefly describe this document"
              className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-300">
              Document Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-yellow-400"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-300">
              Select File
            </label>
            <input
              id="document-file"
              type="file"
              required
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full rounded-lg border border-white/10 bg-[#07111f] p-3 text-sm text-gray-300 file:mr-4 file:rounded-md file:border-0 file:bg-yellow-400 file:px-4 file:py-2 file:font-bold file:text-black"
            />
            <p className="mt-2 text-xs text-gray-500">
              PDF, Word, Excel, PowerPoint and image files. Maximum size: 10 MB.
            </p>
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="rounded-lg bg-yellow-400 px-6 py-3 font-black text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? "UPLOADING..." : "UPLOAD DOCUMENT"}
          </button>
        </form>
      </section>

      {/* DOCUMENT LIBRARY */}
      <section>
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-xl font-black uppercase">
              Document Library
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              {documents.length} document{documents.length === 1 ? "" : "s"} stored
            </p>
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#0d1b2b] px-4 py-3 text-sm text-white outline-none focus:border-yellow-400"
          >
            <option value="All">All Categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {filteredDocuments.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0d1b2b] p-8 text-center">
            <h3 className="text-lg font-bold">
              No documents found
            </h3>
            <p className="mt-2 text-sm text-gray-400">
              Upload a document or select another category.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDocuments.map((document) => (
              <article
                key={document.id}
                className="rounded-xl border border-white/10 bg-[#0d1b2b] p-6"
              >
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                  <div className="min-w-0 flex-1">
                    <span className="rounded-full bg-yellow-400/10 px-3 py-1 text-xs font-bold text-yellow-400">
                      {document.category}
                    </span>

                    <h3 className="mt-4 text-lg font-black">
                      {document.title}
                    </h3>

                    {document.description && (
                      <p className="mt-2 text-sm leading-6 text-gray-400">
                        {document.description}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500">
                      <span>{document.file_name}</span>
                      <span>{formatFileSize(document.file_size)}</span>
                      <span>
                        {new Date(document.created_at).toLocaleDateString("en-AU")}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => handleDownload(document)}
                      className="rounded-lg bg-yellow-400 px-5 py-3 text-sm font-black text-black hover:bg-yellow-300"
                    >
                      DOWNLOAD
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(document)}
                      className="rounded-lg border border-red-500/40 px-5 py-3 text-sm font-bold text-red-400 hover:bg-red-500/10"
                    >
                      DELETE
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
