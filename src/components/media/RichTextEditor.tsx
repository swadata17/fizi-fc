
"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import { Node, mergeAttributes } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { createClient } from "@/lib/supabase/client";

const CaptionImage = Node.create({
  name: "image",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: { default: null },
      alt: { default: null },
      title: { default: null },
      caption: { default: null },
    };
  },

  parseHTML() {
    return [
      {
        tag: "figure",
        getAttrs: (element) => {
          if (!(element instanceof HTMLElement)) return false;
          const img = element.querySelector("img");
          if (!img) return false;

          return {
            src: img.getAttribute("src"),
            alt: img.getAttribute("alt"),
            title: img.getAttribute("title"),
            caption:
              element.querySelector("figcaption")?.textContent || null,
          };
        },
      },
      {
        tag: "img[src]",
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const { caption, ...imageAttributes } = HTMLAttributes;

    return [
      "figure",
      { class: "article-image-figure" },
      [
        "img",
        mergeAttributes(imageAttributes, {
          class: "article-editor-image",
        }),
      ],
      ...(caption
        ? [
            [
              "figcaption",
              { class: "article-image-caption" },
              caption,
            ],
          ]
        : []),
    ];
  },

  addCommands() {
    return {
      setCaptionImage:
        (attributes: {
          src: string;
          alt?: string;
          title?: string;
          caption?: string | null;
        }) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: attributes,
          });
        },
    };
  },
});

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    image: {
      setCaptionImage: (attributes: {
        src: string;
        alt?: string;
        title?: string;
        caption?: string | null;
      }) => ReturnType;
    };
  }
}

type RichTextEditorProps = {
  name: string;
  initialContent?: string;
};

export default function RichTextEditor({
  name,
  initialContent = "",
}: RichTextEditorProps) {
  const [content, setContent] = useState(initialContent);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadError, setUploadError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-yellow-400 underline",
          target: "_blank",
          rel: "noopener noreferrer",
        },
      }),
      CaptionImage,
    ],
    content: initialContent || "<p></p>",
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "min-h-[260px] px-4 py-4 text-white outline-none focus:outline-none",
      },
    },
  });

  function addLink() {
    if (!editor) return;

    const url = window.prompt("Enter the link URL:");
    if (!url) return;

    try {
      const parsedUrl = new URL(url);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        window.alert("Please enter a valid HTTP or HTTPS link.");
        return;
      }

      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: parsedUrl.toString() })
        .run();
    } catch {
      window.alert("Please enter a valid URL.");
    }
  }

  function addImageUrl() {
    if (!editor) return;

    const url = window.prompt("Enter the image URL:");
    if (!url) return;

    try {
      const parsedUrl = new URL(url);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        window.alert("Please enter a valid HTTP or HTTPS link.");
        return;
      }

      const caption = window.prompt("Enter an image caption (optional):");

      editor
        .chain()
        .focus()
        .setCaptionImage({
          src: parsedUrl.toString(),
          alt: caption || "FIZI FC article image",
          title: caption || "",
          caption: caption?.trim() || null,
        })
        .run();
    } catch {
      window.alert("Please enter a valid URL.");
    }
  }

  async function uploadImage(file: File) {
    if (!editor) return;

    setUploadError("");
    setUploadMessage("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setUploadError("Please select a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setUploadError("The image must be smaller than 20 MB.");
      return;
    }

    setUploading(true);
    setUploadMessage("Uploading image to Supabase...");

    try {
      const supabase = createClient();

      const extension =
        file.type === "image/png"
          ? "png"
          : file.type === "image/webp"
            ? "webp"
            : "jpg";

      const filePath = `article-images/${Date.now()}-${crypto.randomUUID()}.${extension}`;

      const { error } = await supabase.storage
        .from("story-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (error) throw new Error(error.message);

      const { data } = supabase.storage
        .from("story-images")
        .getPublicUrl(filePath);

      const caption = window.prompt(
        "Enter a caption for this photo (optional):"
      );

      editor
        .chain()
        .focus()
        .setCaptionImage({
          src: data.publicUrl,
          alt: caption || "FIZI FC article image",
          title: caption || "",
          caption: caption?.trim() || null,
        })
        .run();

      setUploadMessage("Image uploaded and added to your article.");
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : "Unable to upload the image."
      );
      setUploadMessage("");
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  if (!editor) {
    return (
      <div className="min-h-[300px] animate-pulse rounded-lg border border-white/10 bg-[#07111f] p-5 text-sm text-gray-400">
        Loading article editor...
      </div>
    );
  }

  const toolbarButton =
    "rounded-md border border-white/10 px-3 py-2 text-sm font-bold text-gray-300 transition hover:border-yellow-400 hover:text-yellow-400 disabled:cursor-not-allowed disabled:opacity-40";

  const activeButton =
    "border-yellow-400 bg-yellow-400/10 text-yellow-400";

  return (
    <div className="overflow-hidden rounded-lg border border-white/10 bg-[#07111f]">
      <div className="flex flex-wrap gap-2 border-b border-white/10 p-3">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`${toolbarButton} ${
            editor.isActive("bold") ? activeButton : ""
          }`}
        >
          Bold
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`${toolbarButton} ${
            editor.isActive("italic") ? activeButton : ""
          }`}
        >
          Italic
        </button>

        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className={`${toolbarButton} ${
            editor.isActive("heading", { level: 2 }) ? activeButton : ""
          }`}
        >
          H2
        </button>

        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          className={`${toolbarButton} ${
            editor.isActive("heading", { level: 3 }) ? activeButton : ""
          }`}
        >
          H3
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`${toolbarButton} ${
            editor.isActive("bulletList") ? activeButton : ""
          }`}
        >
          Bullets
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`${toolbarButton} ${
            editor.isActive("orderedList") ? activeButton : ""
          }`}
        >
          Numbered list
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`${toolbarButton} ${
            editor.isActive("blockquote") ? activeButton : ""
          }`}
        >
          Quote
        </button>

        <button type="button" onClick={addLink} className={toolbarButton}>
          Add link
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className={`${toolbarButton} border-yellow-400/40 text-yellow-400`}
        >
          {uploading ? "Uploading..." : "Upload photo"}
        </button>

        <button
          type="button"
          onClick={addImageUrl}
          className={toolbarButton}
        >
          Add image URL
        </button>

        <button
          type="button"
          onClick={() =>
            editor.chain().focus().unsetAllMarks().clearNodes().run()
          }
          className={toolbarButton}
        >
          Clear formatting
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          disabled={uploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void uploadImage(file);
          }}
        />
      </div>

      {uploadMessage && (
        <div className="border-b border-white/10 bg-green-500/10 px-4 py-3 text-sm text-green-400">
          {uploadMessage}
        </div>
      )}

      {uploadError && (
        <div className="border-b border-white/10 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {uploadError}
        </div>
      )}

      <EditorContent editor={editor} />

      <textarea
        name={name}
        value={content}
        readOnly
        required
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
      />

      <style jsx global>{`
        .tiptap {
          min-height: 260px;
          line-height: 1.8;
          color: #e5e7eb;
        }

        .tiptap p {
          margin: 0 0 1rem;
        }

        .tiptap h2 {
          margin: 1.75rem 0 0.75rem;
          font-size: 1.5rem;
          font-weight: 900;
          color: #facc15;
        }

        .tiptap h3 {
          margin: 1.5rem 0 0.5rem;
          font-size: 1.2rem;
          font-weight: 800;
          color: #ffffff;
        }

        .tiptap ul,
        .tiptap ol {
          margin: 1rem 0;
          padding-left: 1.5rem;
        }

        .tiptap ul {
          list-style: disc;
        }

        .tiptap ol {
          list-style: decimal;
        }

        .tiptap blockquote {
          margin: 1.5rem 0;
          border-left: 4px solid #facc15;
          padding-left: 1rem;
          color: #9ca3af;
          font-style: italic;
        }

        .tiptap a {
          color: #facc15;
          text-decoration: underline;
        }

        .tiptap figure.article-image-figure {
          margin: 2rem 0;
          text-align: center;
        }

        .tiptap figure.article-image-figure img {
          display: block;
          max-height: 600px;
          width: auto;
          max-width: 100%;
          margin: 0 auto;
          border-radius: 0.75rem;
        }

        .tiptap figcaption.article-image-caption {
          margin-top: 0.75rem;
          color: #9ca3af;
          font-size: 0.85rem;
          font-style: italic;
          line-height: 1.5;
          text-align: center;
        }

        .tiptap p.is-editor-empty:first-child::before {
          content: "Start writing your article...";
          float: left;
          height: 0;
          color: #6b7280;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
