
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import sanitizeHtml from "sanitize-html";
import { createClient } from "@/lib/supabase/server";

type StoryPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function StoryPage({ params }: StoryPageProps) {
  const { slug } = await params;

  const supabase = await createClient();

  const { data: story, error } = await supabase
    .from("stories")
    .select(
      "id, title, slug, excerpt, content, category, cover_image_url, published_at"
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !story) {
    notFound();
  }

  const publishedDate = story.published_at
    ? new Date(story.published_at).toLocaleDateString("en-AU", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  // Sanitise article HTML while preserving images and captions.
  const safeContent = sanitizeHtml(story.content || "", {
    allowedTags: [
      "p",
      "h2",
      "h3",
      "h4",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "ul",
      "ol",
      "li",
      "blockquote",
      "a",
      "img",
      "figure",
      "figcaption",
      "br",
      "hr",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      figure: ["class"],
      figcaption: ["class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["http", "https"],
    },
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        target: "_blank",
        rel: "noopener noreferrer",
      }),
    },
  });

  const { data: relatedStories } = await supabase
    .from("stories")
    .select(
      "id, title, slug, excerpt, category, cover_image_url, published_at"
    )
    .eq("status", "published")
    .eq("category", story.category)
    .neq("id", story.id)
    .order("published_at", { ascending: false })
    .limit(3);

  const formattedRelatedStories = relatedStories || [];

  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07111f]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
          <Link href="/" className="text-2xl font-black tracking-tight">
            FIZI <span className="text-yellow-400">FC.</span>
          </Link>

          <nav className="flex items-center gap-5">
            <Link
              href="/#latest-stories"
              className="hidden text-sm font-bold text-gray-300 transition hover:text-yellow-400 sm:block"
            >
              LATEST STORIES
            </Link>

            <Link
              href="/"
              className="rounded-md bg-yellow-400 px-4 py-2.5 text-xs font-black text-black transition hover:bg-yellow-300"
            >
              BACK TO HOME
            </Link>
          </nav>
        </div>
      </header>

      {/* ARTICLE INTRODUCTION */}
      <section className="border-b border-white/10 bg-[#0b192a]">
        <div className="mx-auto max-w-5xl px-5 py-12 md:px-8 md:py-20">
          <Link
            href="/#latest-stories"
            className="inline-flex items-center gap-2 text-sm font-bold text-yellow-400 transition hover:text-yellow-300"
          >
            <span aria-hidden="true">←</span>
            BACK TO LATEST STORIES
          </Link>

          <div className="mt-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-yellow-400 px-4 py-2 text-xs font-black uppercase tracking-wider text-black">
                {story.category}
              </span>

              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
                FIZI FC NEWSROOM
              </span>
            </div>

            <h1 className="mt-7 max-w-5xl text-4xl font-black uppercase leading-[1.08] tracking-tight md:text-6xl lg:text-7xl">
              {story.title}
            </h1>

            <p className="mt-7 max-w-3xl text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
              {story.excerpt}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4 border-t border-white/10 pt-6 text-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-yellow-400/30 bg-yellow-400/10 font-black text-yellow-400">
                FC
              </div>

              <div>
                <p className="font-bold text-white">FIZI FC</p>
                <p className="mt-1 text-xs text-gray-500">
                  Official Club Newsroom
                </p>
              </div>

              {publishedDate && (
                <>
                  <span className="text-gray-700">|</span>

                  <div>
                    <p className="text-xs text-gray-500">PUBLISHED</p>
                    <time
                      dateTime={story.published_at || undefined}
                      className="mt-1 block font-semibold text-gray-300"
                    >
                      {publishedDate}
                    </time>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FULL COVER IMAGE - NO CROPPING */}
      {story.cover_image_url && (
        <section className="mx-auto max-w-7xl px-5 pt-8 md:px-8 md:pt-12">
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0b192a] md:rounded-2xl">
            <img
              src={story.cover_image_url}
              alt={story.title}
              className="mx-auto block h-auto max-h-[1000px] w-full object-contain"
            />
          </div>
        </section>
      )}

      {/* ARTICLE CONTENT */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="mb-10 flex items-center gap-3">
            <div className="h-1 w-12 bg-yellow-400" />
            <p className="text-xs font-black uppercase tracking-[0.25em] text-yellow-400">
              THE STORY
            </p>
          </div>

          <div
            className="article-content"
            dangerouslySetInnerHTML={{
              __html: safeContent,
            }}
          />

          {/* ARTICLE SIGN-OFF */}
          <div className="mt-16 border-t border-white/10 pt-10">
            <p className="text-xs font-black uppercase tracking-[0.3em] text-yellow-400">
              ONE CLUB. ONE FAMILY.
            </p>

            <h2 className="mt-4 text-2xl font-black uppercase md:text-3xl">
              United by passion.
              <br />
              Driven by ambition.
            </h2>

            <Link
              href="/"
              className="mt-7 inline-flex rounded-lg bg-yellow-400 px-7 py-4 text-sm font-black text-black transition hover:bg-yellow-300"
            >
              RETURN TO FIZI FC
            </Link>
          </div>
        </div>
      </section>

      {/* RELATED STORIES */}
      {formattedRelatedStories.length > 0 && (
        <section className="border-t border-white/10 bg-[#0b192a]">
          <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
            <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.25em] text-yellow-400">
                  KEEP READING
                </p>

                <h2 className="mt-3 text-3xl font-black uppercase md:text-4xl">
                  MORE FROM FIZI.
                </h2>

                <p className="mt-3 text-sm text-gray-400">
                  More stories from the FIZI FC newsroom.
                </p>
              </div>

              <Link
                href="/#latest-stories"
                className="text-sm font-bold text-yellow-400 transition hover:text-yellow-300"
              >
                ALL STORIES →
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {formattedRelatedStories.map((relatedStory) => (
                <Link
                  key={relatedStory.id}
                  href={`/stories/${relatedStory.slug}`}
                  className="group overflow-hidden rounded-xl border border-white/10 bg-[#07111f] transition hover:-translate-y-1 hover:border-yellow-400/40"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#10243a]">
                    {relatedStory.cover_image_url ? (
                      <Image
                        src={relatedStory.cover_image_url}
                        alt={relatedStory.title}
                        fill
                        unoptimized
                        className="object-cover transition duration-500 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-4xl font-black text-yellow-400">
                          FIZI FC
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <span className="text-xs font-black uppercase tracking-wider text-yellow-400">
                      {relatedStory.category}
                    </span>

                    <h3 className="mt-3 text-xl font-black uppercase leading-tight transition group-hover:text-yellow-400">
                      {relatedStory.title}
                    </h3>

                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-400">
                      {relatedStory.excerpt}
                    </p>

                    <span className="mt-6 inline-flex items-center gap-2 text-xs font-black uppercase text-white">
                      READ STORY
                      <span className="transition group-hover:translate-x-1">
                        →
                      </span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#07111f] px-6 py-9 text-center">
        <Link href="/" className="text-xl font-black">
          FIZI <span className="text-yellow-400">FC.</span>
        </Link>

        <p className="mt-3 text-xs text-gray-500">
          ONE CLUB. ONE FAMILY.
        </p>

        <p className="mt-5 text-xs text-gray-600">
          © {new Date().getFullYear()} FIZI FOOTBALL CLUB. ALL RIGHTS RESERVED.
        </p>
      </footer>

      {/* ARTICLE FORMATTING */}
      <style>{`
        .article-content {
          color: #d1d5db;
          font-size: 1.05rem;
          line-height: 2;
          overflow-wrap: anywhere;
        }

        .article-content p {
          margin: 0 0 1.5rem;
        }

        .article-content h2 {
          margin: 3rem 0 1rem;
          color: #ffffff;
          font-size: clamp(1.6rem, 4vw, 2.2rem);
          font-weight: 900;
          line-height: 1.2;
          text-transform: uppercase;
        }

        .article-content h3 {
          margin: 2.5rem 0 1rem;
          color: #facc15;
          font-size: 1.4rem;
          font-weight: 800;
          line-height: 1.3;
        }

        .article-content h4 {
          margin: 2rem 0 0.75rem;
          color: #ffffff;
          font-size: 1.15rem;
          font-weight: 800;
        }

        .article-content strong,
        .article-content b {
          color: #ffffff;
          font-weight: 800;
        }

        .article-content em,
        .article-content i {
          color: #e5e7eb;
        }

        .article-content a {
          color: #facc15;
          text-decoration: underline;
          text-underline-offset: 4px;
        }

        .article-content ul,
        .article-content ol {
          margin: 1.5rem 0 2rem;
          padding-left: 1.75rem;
        }

        .article-content ul {
          list-style: disc;
        }

        .article-content ol {
          list-style: decimal;
        }

        .article-content li {
          margin-bottom: 0.6rem;
          padding-left: 0.3rem;
        }

        .article-content blockquote {
          margin: 2.5rem 0;
          border-left: 4px solid #facc15;
          border-radius: 0 0.75rem 0.75rem 0;
          background: #0d1b2b;
          padding: 1.5rem 1.75rem;
          color: #ffffff;
          font-size: 1.2rem;
          font-weight: 700;
          font-style: italic;
          line-height: 1.7;
        }

        .article-content img {
          display: block;
          width: auto;
          max-width: 100%;
          max-height: 650px;
          height: auto;
          margin: 2.5rem auto;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 0.75rem;
        }

        /* ARTICLE IMAGE CAPTIONS */
        .article-content figure {
          margin: 2.5rem auto;
          max-width: 100%;
        }

        .article-content figure img {
          margin: 0 auto;
        }

        .article-content figcaption {
          margin-top: 0.75rem;
          color: #9ca3af;
          font-size: 0.875rem;
          line-height: 1.6;
          text-align: center;
          font-style: italic;
        }

        .article-content hr {
          margin: 2.5rem 0;
          border-color: rgba(255,255,255,0.12);
        }

        @media (max-width: 640px) {
          .article-content {
            font-size: 1rem;
            line-height: 1.9;
          }

          .article-content blockquote {
            padding: 1.25rem;
            font-size: 1.05rem;
          }
        }
      `}</style>
    </main>
  );
}
