
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type CoverImageUploadProps = {
  initialUrl?: string | null;
  required?: boolean;
};

export default function CoverImageUpload({
  initialUrl = "",
  required = false,
}: CoverImageUploadProps) {
  const [imageUrl, setImageUrl] = useState(initialUrl || "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setSuccess("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError("The image must be smaller than 20 MB.");
      event.target.value = "";
      return;
    }

    setUploading(true);

    try {
      const supabase = createClient();

      const extension =
        file.type === "image/png"
          ? "png"
          : file.type === "image/webp"
            ? "webp"
            : "jpg";

      const filePath = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("story-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data } = supabase.storage
        .from("story-images")
        .getPublicUrl(filePath);

      setImageUrl(data.publicUrl);
      setSuccess("Cover image uploaded successfully.");
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload the image."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      <input
        type="hidden"
        name="cover_image_url"
        value={imageUrl}
        required={required}
      />

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={uploading}
        onChange={handleFileChange}
        className="w-full rounded-lg border border-white/10 bg-[#07111f] px-3 py-2.5 text-sm text-gray-300 file:mr-3 file:rounded-md file:border-0 file:bg-yellow-400 file:px-3 file:py-2 file:font-bold file:text-black disabled:opacity-50"
      />

      <p className="text-xs text-gray-500">
        JPG, PNG or WEBP. Maximum 20 MB. Images upload directly to Supabase.
      </p>

      {uploading && (
        <p className="text-sm font-semibold text-yellow-400">
          Uploading image... Please wait.
        </p>
      )}

      {success && (
        <p className="text-sm font-semibold text-green-400">
          {success}
        </p>
      )}

      {error && (
        <p className="text-sm font-semibold text-red-400">
          {error}
        </p>
      )}

      {imageUrl && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-400">
            Cover image preview
          </p>

          <img
            src={imageUrl}
            alt="Selected cover image"
            className="max-h-64 w-full rounded-lg border border-white/10 object-cover"
          />
        </div>
      )}
    </div>
  );
}
