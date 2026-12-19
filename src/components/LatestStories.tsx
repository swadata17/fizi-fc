
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";

type Story = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  cover_image_url: string | null;
  published_at: string | null;
  is_featured: boolean;
};

function formatDate(date: string | null) {
  if (!date) return "LATEST NEWS";

  return new Date(date).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// FIZI FC LOGO PLACEHOLDER
function StoryPlaceholder({
  featured = false,
}: {
  featured?: boolean;
}) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#07111f] p-8">
      <Image
        src="/fizi-logo.png"
        alt="FIZI Football Club"
        width={featured ? 320 : 200}
        height={featured ? 320 : 200}
        priority={featured}
        unoptimized
        className={`h-auto w-auto object-contain ${
          featured
            ? "max-h-64 max-w-[65%]"
            : "max-h-40 max-w-[60%]"
        }`}
      />
    </div>
  );
}

export default async function LatestStories() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("stories")
    .select(
      "id, title, slug, excerpt, category, cover_image_url, published_at, is_featured"
    )
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(7);

  if (error) {
    console.error("Unable to load latest stories:", error.message);
  }

  const stories = (data || []) as Story[];

  // Featured article appears as the main story.
  // If no article is featured, the newest published article is shown.
  const featuredStory =
    stories.find((story) => story.is_featured) || stories[0];

  const remainingStories = featuredStory
    ? stories.filter((story) => story.id !== featuredStory.id)
    : [];

  return (
    <section
      id="latest-stories"
      className="bg-[#07111f] px-5 py-12 text-white sm:px-8 sm:py-20 md:py-24"
    >
      <div className="mx-auto max-w-7xl">

        {/* SECTION HEADER */}

        <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-yellow-400">
              THE LATEST FROM FIZI
            </p>

            <h2 className="mt-3 text-3xl font-black uppercase tracking-tight sm:text-5xl">
              LATEST STORIES.
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
              Match reports, club announcements, player stories and
              everything happening across the FIZI FC family.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-yellow-400">
            <span className="h-2 w-2 rounded-full bg-yellow-400" />
            FIZI FC NEWSROOM
          </div>
        </div>

        {/* EMPTY STATE */}

        {!featuredStory ? (
          <div className="rounded-2xl border border-white/10 bg-[#0b192a] px-6 py-12 text-center sm:py-20">
            <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
              FIZI FC NEWSROOM
            </p>

            <h3 className="mt-5 text-2xl font-black uppercase sm:text-3xl">
              STORIES COMING SOON.
            </h3>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-400">
              We're preparing the latest news and updates from our
              players, teams and club community. Check back soon.
            </p>
          </div>
        ) : (
          <>
            {/* FEATURED STORY */}

            <Link
              href={`/stories/${featuredStory.slug}`}
              className="group grid overflow-hidden rounded-2xl border border-white/10 bg-[#0b192a] transition duration-300 hover:border-yellow-400/50 lg:grid-cols-2"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-[#07111f] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[430px]">
                {featuredStory.cover_image_url ? (
                  <Image
                    src={featuredStory.cover_image_url}
                    alt={featuredStory.title}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain p-2 transition duration-500"
                  />
                ) : (
                  <StoryPlaceholder featured />
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                <span className="absolute left-4 top-4 rounded bg-yellow-400 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-black sm:left-5 sm:top-5 sm:px-4">
                  FEATURED STORY
                </span>

                <div className="absolute bottom-4 left-4 flex items-center gap-2 sm:bottom-5 sm:left-5">
                  <span className="rounded bg-black/70 px-3 py-2 text-xs font-bold text-white backdrop-blur-sm">
                    {featuredStory.category}
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
                <p className="text-xs font-black uppercase tracking-[0.25em] text-yellow-400">
                  THE BIG STORY
                </p>

                <h3 className="mt-4 text-2xl font-black uppercase leading-tight transition group-hover:text-yellow-400 sm:mt-5 sm:text-4xl lg:text-5xl">
                  {featuredStory.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-slate-400 sm:mt-6 sm:text-base sm:leading-8">
                  {featuredStory.excerpt}
                </p>

                <p className="mt-4 text-xs font-bold text-slate-500 sm:mt-6">
                  FIZI FC
                  {featuredStory.published_at && (
                    <> · {formatDate(featuredStory.published_at)}</>
                  )}
                </p>

                <div className="mt-6 flex items-center gap-3 sm:mt-9 sm:gap-4">
                  <span className="inline-flex rounded-md bg-yellow-400 px-5 py-4 text-xs font-black uppercase tracking-wider text-black transition group-hover:bg-yellow-300 sm:px-6">
                    READ FULL STORY
                  </span>

                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-xl transition group-hover:border-yellow-400 group-hover:bg-yellow-400 group-hover:text-black">
                    →
                  </span>
                </div>
              </div>
            </Link>

            {/* MORE STORIES */}

            {remainingStories.length > 0 && (
              <div className="mt-12 sm:mt-16">
                <div className="mb-7 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.25em] text-yellow-400">
                      MORE FROM THE CLUB
                    </p>

                    <h3 className="mt-2 text-2xl font-black uppercase">
                      MORE STORIES.
                    </h3>
                  </div>

                  <span className="hidden text-xs font-bold tracking-widest text-slate-500 sm:block">
                    LATEST CLUB UPDATES
                  </span>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {remainingStories.map((story) => (
                    <Link
                      key={story.id}
                      href={`/stories/${story.slug}`}
                      className="group overflow-hidden rounded-xl border border-white/10 bg-[#0b192a] transition duration-300 hover:-translate-y-1 hover:border-yellow-400/50"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#07111f]">
                        {story.cover_image_url ? (
                          <Image
                            src={story.cover_image_url}
                            alt={story.title}
                            fill
                            unoptimized
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-contain p-2 transition duration-500"
                          />
                        ) : (
                          <StoryPlaceholder />
                        )}

                        <span className="absolute bottom-4 left-4 rounded bg-yellow-400 px-3 py-2 text-[10px] font-black uppercase text-black">
                          {story.category}
                        </span>
                      </div>

                      <div className="p-5 sm:p-6">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                          FIZI FC · {formatDate(story.published_at)}
                        </p>

                        <h4 className="mt-4 text-xl font-black uppercase leading-snug transition group-hover:text-yellow-400">
                          {story.title}
                        </h4>

                        <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-400">
                          {story.excerpt}
                        </p>

                        <p className="mt-6 text-xs font-black uppercase tracking-widest text-yellow-400">
                          READ STORY →
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* NEWSROOM FOOTER */}

        <div className="mt-10 flex flex-col items-start justify-between gap-5 border-t border-white/10 pt-8 sm:mt-14 sm:flex-row sm:items-center">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
            ONE CLUB. ONE FAMILY.
          </p>

          <Link
            href="/members/dashboard/media"
            className="text-xs font-black uppercase tracking-widest text-yellow-400 hover:text-yellow-300"
          >
            FIZI FC NEWSROOM
          </Link>
        </div>

      </div>
    </section>
  );
}
