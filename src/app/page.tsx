import LatestStories from "@/components/LatestStories";

import { createClient } from "@/lib/supabase/server";

const navigation = [
  ["HOME", "#home"],
  ["CLUB", "#about"],
  ["TEAMS", "#teams"],
  ["MATCH CENTRE", "#fixtures"],
  ["NEWS", "#news"],
  ["ANNOUNCEMENTS", "#announcements"],
  ["SPONSORS", "#sponsors"],
];

export default async function Home() {
  const supabase = await createClient();

  const { data: fixtures } = await supabase
    .from("fixtures")
    .select("*")
    .order("match_date", { ascending: true });

  const seniorsFixtures = (fixtures || []).filter(
    (fixture) => fixture.team === "seniors"
  );

  const reservesFixtures = (fixtures || []).filter(
    (fixture) => fixture.team === "reserves"
  );

  const { data: announcements } = await supabase
    .from("announcements")
    .select("id, title, content, published_at, created_at")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(6);

  const featuredNews = [
    {
      category: "CLUB ACHIEVEMENT",
      title: "RESERVES ARE LEAGUE CHAMPIONS.",
      description:
        "A season to remember. Congratulations to our Reserves on winning the 2026 league title.",
      image: "/fizi-reserves-champions.jpg",
      link: "#teams",
      action: "EXPLORE OUR TEAMS",
    },
    {
      category: "CLUB MILESTONE",
      title: "FIZI FC PROMOTED TO DIVISION TWO.",
      description:
        "Another important milestone in our club's journey following a successful promotion playoff final.",
      image: "/fizi-seniors-promotion.jpg",
      link: "#fixtures",
      action: "VISIT MATCH CENTRE",
    },
    {
      category: "CLUB IDENTITY",
      title: "ONE CLUB. ONE FAMILY.",
      description:
        "United by passion. Driven by ambition. Discover the people and teams behind FIZI FC.",
      image: "/fizi-squad-blue.jpg",
      link: "#about",
      action: "DISCOVER OUR CLUB",
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#07111f] text-white">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07111f]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4">
          <a href="#home" className="flex shrink-0 items-center gap-3">
            <img
              src="/fizi-logo.png"
              alt="FIZI FC Crest"
              className="h-12 w-12 object-contain"
            />

            <span className="text-xl font-black tracking-tight sm:text-2xl">
              FIZI <span className="text-yellow-400">FC.</span>
            </span>
          </a>

          <nav className="hidden items-center gap-5 lg:flex xl:gap-7">
            {navigation.map(([label, link]) => (
              <a
                key={label}
                href={link}
                className="whitespace-nowrap text-[11px] font-black tracking-wider text-slate-300 transition hover:text-yellow-400"
              >
                {label}
              </a>
            ))}
          </nav>

          <a
            href="/members/login"
            className="shrink-0 rounded-md bg-yellow-400 px-4 py-3 text-[11px] font-black text-black transition hover:bg-yellow-300 sm:px-5"
          >
            MEMBERS LOGIN
          </a>
        </div>

        <nav className="flex gap-5 overflow-x-auto border-t border-white/5 px-5 py-3 lg:hidden">
          {navigation.map(([label, link]) => (
            <a
              key={label}
              href={link}
              className="shrink-0 text-[10px] font-black tracking-wider text-slate-300 hover:text-yellow-400"
            >
              {label}
            </a>
          ))}
        </nav>
      </header>

      {/* CENTRED HERO */}
      <section
        id="home"
        className="relative isolate overflow-hidden border-b border-white/10 bg-[#07111f]"
      >
        {/* Mobile: show the complete squad photograph */}
        <div className="relative w-full sm:absolute sm:inset-0 sm:-z-20 sm:h-full">
          <img
            src="/fizi-squad-blue.jpg"
            alt="FIZI FC full team"
            className="block h-auto w-full object-contain sm:absolute sm:inset-0 sm:h-full sm:object-cover sm:object-[center_20%]"
          />

          {/* Image overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#07111f] via-[#07111f]/10 to-transparent sm:bg-gradient-to-r sm:from-[#040b13]/85 sm:via-[#07111f]/55 sm:to-[#07111f]/10" />

          <div className="absolute inset-0 hidden bg-gradient-to-t from-[#07111f] via-transparent to-[#07111f]/20 sm:block" />
        </div>

        {/* Centred hero content */}
        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-5 pb-16 pt-6 text-center sm:min-h-[720px] sm:justify-center sm:px-8 sm:pb-20 sm:pt-24">
          <p className="mb-6 text-xs font-black tracking-[0.3em] text-yellow-400 sm:text-sm">
            ADELAIDE • SOUTH AUSTRALIA
          </p>

          <h1 className="text-5xl font-black leading-[0.95] tracking-tighter sm:text-7xl lg:text-8xl">
            WELCOME TO
            <br />
            <span className="text-yellow-400">FIZI FC.</span>
          </h1>

          <p className="mt-7 max-w-2xl text-xl font-bold leading-8 text-white sm:text-2xl">
            United by passion. Driven by ambition.
          </p>

          <p className="mt-3 max-w-xl text-base leading-7 text-slate-200 sm:text-lg">
            One club. One community. One family. Welcome to FIZI FC.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <a
              href="#news"
              className="rounded-md bg-yellow-400 px-7 py-4 text-sm font-black text-black transition hover:-translate-y-1 hover:bg-yellow-300"
            >
              EXPLORE THE CLUB →
            </a>

            <a
              href="#fixtures"
              className="rounded-md border border-white/50 bg-black/20 px-7 py-4 text-sm font-black text-white backdrop-blur transition hover:border-yellow-400 hover:text-yellow-400"
            >
              MATCH CENTRE
            </a>
          </div>

          <a
            href="#news"
            className="mt-12 hidden items-center gap-3 text-xs font-black tracking-widest text-white/70 transition hover:text-yellow-400 sm:flex"
          >
            DISCOVER FIZI FC
            <span className="text-xl">↓</span>
          </a>
        </div>
      </section>

      {/* LATEST STORIES */}
      <LatestStories />
      {/* MEMBERSHIP BANNER */}
      <section className="px-6 pb-20">
        <a
          href="/register"
          className="group relative mx-auto flex min-h-[280px] max-w-7xl items-center overflow-hidden rounded-xl border border-white/10 bg-[#102844] p-8 transition hover:border-yellow-400/60 sm:min-h-[320px] sm:p-14"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_50%,rgba(234,179,8,0.18),transparent_50%)]" />

          <div className="relative z-10 max-w-2xl">
            <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
              BECOME PART OF THE FAMILY
            </p>

            <h2 className="mt-5 text-4xl font-black leading-tight sm:text-6xl">
              YOUR CLUB.
              <br />
              YOUR COMMUNITY.
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
              Join FIZI FC and become part of a club built on teamwork,
              commitment, respect and community.
            </p>

            <span className="mt-8 inline-flex rounded-md bg-yellow-400 px-7 py-4 text-xs font-black text-black transition group-hover:bg-yellow-300">
              JOIN FIZI FC →
            </span>
          </div>

          <img
            src="/fizi-logo.png"
            alt=""
            className="absolute -right-12 hidden h-[340px] w-[340px] object-contain opacity-20 transition duration-700 group-hover:rotate-6 group-hover:scale-105 md:block"
          />
        </a>
      </section>

      {/* MATCH CENTRE */}
      <section id="fixtures" className="border-y border-white/10 bg-[#0b192a]">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
                FOLLOW THE ACTION
              </p>

              <h2 className="mt-3 text-4xl font-black sm:text-5xl">
                MATCH CENTRE.
              </h2>

              <p className="mt-4 text-sm text-slate-400 sm:text-base">
                Follow our Seniors and Reserves throughout the season.
              </p>
            </div>

            <span className="text-xs font-black tracking-widest text-yellow-400">
              2027 SEASON
            </span>
          </div>

          <div className="mt-12 grid gap-7 lg:grid-cols-2">
            {[
              {
                name: "SENIORS",
                subtitle: "FIRST TEAM",
                matches: seniorsFixtures,
                image: "/fizi-seniors-promotion.jpg",
              },
              {
                name: "RESERVES",
                subtitle: "DEVELOPMENT TEAM",
                matches: reservesFixtures,
                image: "/fizi-reserves-team.jpg",
              },
            ].map((team) => (
              <div
                key={team.name}
                className="group overflow-hidden rounded-xl border border-white/10 bg-[#07111f] transition hover:border-yellow-400/50"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={team.image}
                    alt={`${team.name} team`}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-r from-[#07111f]/90 to-transparent" />

                  <div className="absolute bottom-5 left-6">
                    <p className="text-[10px] font-black tracking-[0.3em] text-yellow-400">
                      {team.subtitle}
                    </p>

                    <h3 className="mt-2 text-3xl font-black">
                      {team.name}
                    </h3>
                  </div>
                </div>

                <div className="p-6">
                  {team.matches.length === 0 ? (
                    <div className="rounded-lg border border-white/10 bg-[#0b192a] p-6">
                      <p className="font-black">FIXTURES COMING SOON</p>

                      <p className="mt-2 text-sm leading-6 text-slate-400">
                        Official match schedules and results will be published
                        here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {team.matches.map((fixture) => {
                        const matchDate = new Date(
                          `${fixture.match_date}T00:00:00`
                        ).toLocaleDateString("en-AU", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        });

                        const homeTeam = fixture.is_home
                          ? "FIZI FC"
                          : fixture.opponent;

                        const awayTeam = fixture.is_home
                          ? fixture.opponent
                          : "FIZI FC";

                        return (
                          <div
                            key={fixture.id}
                            className="rounded-lg border border-white/10 bg-[#0b192a] p-5 transition hover:border-yellow-400/40"
                          >
                            <div className="flex flex-wrap justify-between gap-3">
                              <span className="text-[10px] font-black tracking-widest text-slate-400">
                                {fixture.competition || "CLUB FIXTURE"}
                              </span>

                              <span className="rounded-full bg-yellow-400/10 px-3 py-1 text-[10px] font-black uppercase text-yellow-400">
                                {fixture.status}
                              </span>
                            </div>

                            <div className="mt-6 flex items-center justify-between gap-3">
                              <div className="flex-1 text-center">
                                <p className="text-sm font-black sm:text-base">
                                  {homeTeam}
                                </p>
                              </div>

                              {fixture.status === "played" &&
                              fixture.home_score !== null &&
                              fixture.away_score !== null ? (
                                <p className="text-2xl font-black text-yellow-400">
                                  {fixture.home_score} - {fixture.away_score}
                                </p>
                              ) : (
                                <p className="text-xs font-black text-slate-500">
                                  VS
                                </p>
                              )}

                              <div className="flex-1 text-center">
                                <p className="text-sm font-black sm:text-base">
                                  {awayTeam}
                                </p>
                              </div>
                            </div>

                            <div className="mt-5 border-t border-white/10 pt-4 text-center text-xs leading-6 text-slate-400">
                              <p>{matchDate}</p>

                              {fixture.match_time && (
                                <p>
                                  Kick-off:{" "}
                                  {String(fixture.match_time).slice(0, 5)}
                                </p>
                              )}

                              <p>{fixture.venue}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ANNOUNCEMENTS */}
      <section
        id="announcements"
        className="mx-auto max-w-7xl px-6 py-20"
      >
        <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
          OFFICIAL CLUB UPDATES
        </p>

        <h2 className="mt-3 text-4xl font-black sm:text-5xl">
          ANNOUNCEMENTS.
        </h2>

        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
          Important news, notices and updates from FIZI FC.
        </p>

        {!announcements || announcements.length === 0 ? (
          <div className="mt-10 rounded-xl border border-white/10 bg-[#0b192a] p-8">
            <h3 className="text-xl font-black">
              NO ANNOUNCEMENTS AT THE MOMENT
            </h3>

            <p className="mt-3 text-sm text-slate-400">
              Check back soon for the latest updates from the club.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {announcements.map((announcement) => (
              <a
                key={announcement.id}
                href="#announcements"
                className="group rounded-xl border border-white/10 bg-[#0b192a] p-7 transition hover:-translate-y-1 hover:border-yellow-400/50"
              >
                <p className="text-[10px] font-black tracking-widest text-yellow-400">
                  {new Date(
                    announcement.published_at || announcement.created_at
                  ).toLocaleDateString("en-AU", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>

                <h3 className="mt-5 text-xl font-black transition group-hover:text-yellow-400">
                  {announcement.title}
                </h3>

                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-400">
                  {announcement.content}
                </p>

                <p className="mt-6 text-xs font-black text-yellow-400">
                  CLUB ANNOUNCEMENT ↗
                </p>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* CLUB IDENTITY */}
      <section id="about" className="px-6 pb-20">
        <a
          href="#teams"
          className="group relative mx-auto flex min-h-[380px] max-w-7xl items-center overflow-hidden rounded-xl border border-white/10"
        >
          <img
            src="/fizi-squad-blue.jpg"
            alt="FIZI FC squad"
            className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#040b13]/95 via-[#07111f]/70 to-transparent" />

          <div className="relative z-10 max-w-2xl px-8 py-16 sm:px-14">
            <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
              OUR IDENTITY
            </p>

            <h2 className="mt-5 text-4xl font-black leading-tight sm:text-6xl">
              ONE CLUB.
              <br />
              ONE FAMILY.
            </h2>

            <p className="mt-6 text-sm leading-7 text-slate-200 sm:text-base">
              FIZI FC is built on teamwork, commitment, respect and community.
              United by passion. Driven by ambition.
            </p>

            <span className="mt-8 inline-flex rounded-md bg-yellow-400 px-6 py-4 text-xs font-black text-black transition group-hover:bg-yellow-300">
              DISCOVER OUR CLUB →
            </span>
          </div>
        </a>
      </section>

      {/* TEAMS */}
      <section id="teams" className="border-y border-white/10 bg-[#0b192a]">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
            OUR TEAMS
          </p>

          <h2 className="mt-3 text-4xl font-black sm:text-5xl">
            REPRESENT THE BADGE.
          </h2>

          <p className="mt-4 text-sm text-slate-400 sm:text-base">
            Two teams. One club. One family.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <a
              href="#fixtures"
              className="group relative min-h-[350px] overflow-hidden rounded-xl border border-white/10"
            >
              <img
                src="/fizi-seniors-promotion.jpg"
                alt="FIZI FC Seniors"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#040b13] via-[#07111f]/30 to-transparent" />

              <div className="absolute bottom-0 left-0 p-8">
                <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
                  FIRST TEAM • 01
                </p>

                <h3 className="mt-3 text-4xl font-black">SENIORS.</h3>

                <p className="mt-4 text-sm font-bold text-white">
                  EXPLORE SENIORS →
                </p>
              </div>
            </a>

            <a
              href="#fixtures"
              className="group relative min-h-[350px] overflow-hidden rounded-xl border border-white/10"
            >
              <img
                src="/fizi-reserves-team.jpg"
                alt="FIZI FC Reserves"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#040b13] via-[#07111f]/30 to-transparent" />

              <div className="absolute bottom-0 left-0 p-8">
                <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
                  DEVELOPMENT TEAM • 02
                </p>

                <h3 className="mt-3 text-4xl font-black">RESERVES.</h3>

                <p className="mt-4 text-sm font-bold text-white">
                  EXPLORE RESERVES →
                </p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* SPONSORS */}
      <section id="sponsors" className="mx-auto max-w-7xl px-6 py-20">
        <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
          OUR PARTNERS
        </p>

        <h2 className="mt-3 text-4xl font-black sm:text-5xl">
          POWERED BY OUR COMMUNITY.
        </h2>

        <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
          We are proud to work alongside businesses and community partners
          who support our players, our club and our journey.
        </p>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {["PRINCIPAL PARTNER", "CLUB PARTNER", "COMMUNITY PARTNER"].map(
            (partner) => (
              <div
                key={partner}
                className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-white/10 bg-[#0b192a] p-7 transition hover:border-yellow-400/50"
              >
                <p className="text-xs font-black tracking-widest text-yellow-400">
                  {partner}
                </p>

                <p className="mt-5 text-sm font-bold text-slate-500">
                  SPONSOR LOGO
                </p>
              </div>
            )
          )}
        </div>

        <a
          href="mailto:fizifc.adelaide@gmail.com?subject=FIZI%20FC%20Sponsorship%20Enquiry"
          className="group relative mt-12 block overflow-hidden rounded-xl bg-yellow-400 p-9 text-black transition hover:bg-yellow-300 sm:p-14"
        >
          <p className="text-xs font-black tracking-[0.3em] text-black/60">
            PARTNER WITH FIZI FC
          </p>

          <h3 className="mt-4 text-4xl font-black sm:text-5xl">
            GROW WITH OUR CLUB.
          </h3>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-black/70">
            Support local football, connect with our community and become
            part of the FIZI FC journey.
          </p>

          <span className="mt-8 inline-flex rounded-md bg-[#07111f] px-7 py-4 text-xs font-black text-white transition group-hover:bg-black">
            BECOME A SPONSOR →
          </span>
        </a>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#040b13]">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/fizi-logo.png"
                alt="FIZI FC"
                className="h-12 w-12 object-contain"
              />

              <h2 className="text-2xl font-black">
                FIZI <span className="text-yellow-400">FC.</span>
              </h2>
            </div>

            <p className="mt-5 text-sm leading-7 text-slate-500">
              United by passion. Driven by ambition. One club, one community,
              one family.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-black tracking-widest text-yellow-400">
              EXPLORE
            </h3>

            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-400">
              <a href="#about" className="hover:text-yellow-400">
                About FIZI FC
              </a>
              <a href="#teams" className="hover:text-yellow-400">
                Our Teams
              </a>
              <a href="#fixtures" className="hover:text-yellow-400">
                Fixtures & Results
              </a>
              <a href="#news" className="hover:text-yellow-400">
                Latest News
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-black tracking-widest text-yellow-400">
              MEMBERS
            </h3>

            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-400">
              <a href="/members/login" className="hover:text-yellow-400">
                Members Login
              </a>
              <a href="/register" className="hover:text-yellow-400">
                Register with FIZI FC
              </a>
              <a
                href="/members/dashboard/documents/library"
                className="hover:text-yellow-400"
              >
                Document Library
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-black tracking-widest text-yellow-400">
              CONTACT
            </h3>

            <p className="mt-5 text-sm leading-7 text-slate-400">
              Adelaide, South Australia
            </p>

            <a
              href="mailto:fizifc.adelaide@gmail.com"
              className="mt-3 block text-sm text-slate-400 transition hover:text-yellow-400"
            >
              fizifc.adelaide@gmail.com
            </a>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-6 text-xs text-slate-600 sm:flex-row">
            <p>© 2026 FIZI FC. All rights reserved.</p>
            <p>ONE CLUB. ONE FAMILY.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}

