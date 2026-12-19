import SiteHeader from "@/components/SiteHeader";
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
<main className="min-h-screen overflow-x-clip bg-[#07111f] text-white">
      {/* RESPONSIVE HEADER */}
<SiteHeader />


      {/* CENTRED HERO */}
      <section
        id="home"
        className="relative isolate overflow-hidden border-b border-white/10 bg-[#07111f]"
      >
        {/* Background squad photograph */}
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

        {/* Hero content */}
        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-5 pb-12 pt-5 text-center sm:min-h-[720px] sm:justify-center sm:px-8 sm:pb-20 sm:pt-24">
          <p className="mb-4 text-[10px] font-black tracking-[0.25em] text-yellow-400 sm:mb-6 sm:text-sm sm:tracking-[0.3em]">
            ADELAIDE • SOUTH AUSTRALIA
          </p>

          <h1 className="text-4xl font-black leading-[0.95] tracking-tighter sm:text-7xl lg:text-8xl">
            WELCOME TO
            <br />
            <span className="text-yellow-400">FIZI FC.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-lg font-bold leading-7 text-white sm:mt-7 sm:text-2xl sm:leading-8">
            United by passion. Driven by ambition.
          </p>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-200 sm:mt-3 sm:text-lg sm:leading-7">
            One club. One community. One family. Welcome to FIZI FC.
          </p>

          <div className="mt-7 flex w-full max-w-sm flex-col justify-center gap-3 sm:mt-9 sm:max-w-none sm:flex-row sm:gap-4">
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
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-6 sm:py-20">
          {/* SECTION HEADER */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
                FOLLOW THE ACTION
              </p>

              <h2 className="mt-3 text-3xl font-black sm:text-5xl">
                MATCH CENTRE.
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:mt-4 sm:text-base">
                Follow our Seniors and Reserves throughout the season.
              </p>
            </div>

            <span className="text-xs font-black tracking-widest text-yellow-400">
              2027 SEASON
            </span>
          </div>

          {/* TEAM FIXTURE CARDS */}
          <div className="mt-8 grid gap-5 lg:mt-12 lg:grid-cols-2">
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
                {/* TEAM IMAGE */}
                <div className="relative h-36 overflow-hidden sm:h-44">
                  <img
                    src={team.image}
                    alt={`${team.name} team`}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-r from-[#07111f]/90 to-transparent" />

                  <div className="absolute bottom-4 left-5 sm:bottom-5 sm:left-6">
                    <p className="text-[10px] font-black tracking-[0.3em] text-yellow-400">
                      {team.subtitle}
                    </p>

                    <h3 className="mt-1 text-2xl font-black sm:mt-2 sm:text-3xl">
                      {team.name}
                    </h3>
                  </div>
                </div>

                {/* FIXTURE CONTENT */}
                <div className="p-4 sm:p-6">
                  {team.matches.length === 0 ? (
                    <div className="rounded-lg border border-white/10 bg-[#0b192a] p-5 sm:p-6">
                      <p className="text-sm font-black sm:text-base">
                        FIXTURES COMING SOON
                      </p>

                      <p className="mt-2 text-sm leading-6 text-slate-400">
                        Official match schedules and results will be published here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 sm:space-y-4">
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
                            className="rounded-lg border border-white/10 bg-[#0b192a] p-4 transition hover:border-yellow-400/40 sm:p-5"
                          >
                            {/* COMPETITION AND STATUS */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[9px] font-black tracking-widest text-slate-400 sm:text-[10px]">
                                {fixture.competition || "CLUB FIXTURE"}
                              </span>

                              <span className="rounded-full bg-yellow-400/10 px-3 py-1 text-[9px] font-black uppercase text-yellow-400 sm:text-[10px]">
                                {fixture.status}
                              </span>
                            </div>

                            {/* TEAMS AND SCORE */}
                            <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
                              <div className="min-w-0 text-center">
                                <p className="break-words text-xs font-black leading-5 text-white sm:text-base">
                                  {homeTeam}
                                </p>
                              </div>

                              {fixture.status === "played" &&
                              fixture.home_score !== null &&
                              fixture.away_score !== null ? (
                                <p className="whitespace-nowrap text-xl font-black text-yellow-400 sm:text-2xl">
                                  {fixture.home_score} - {fixture.away_score}
                                </p>
                              ) : (
                                <p className="text-[10px] font-black tracking-widest text-slate-500 sm:text-xs">
                                  VS
                                </p>
                              )}

                              <div className="min-w-0 text-center">
                                <p className="break-words text-xs font-black leading-5 text-white sm:text-base">
                                  {awayTeam}
                                </p>
                              </div>
                            </div>

                            {/* MATCH DETAILS */}
                            <div className="mt-5 space-y-1 border-t border-white/10 pt-3 text-center text-[11px] leading-5 text-slate-400 sm:text-xs sm:leading-6">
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
        className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20"
      >
        <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
          OFFICIAL CLUB UPDATES
        </p>

        <h2 className="mt-3 text-3xl font-black leading-tight tracking-tight sm:text-5xl">
          ANNOUNCEMENTS.
        </h2>

        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
          Important news, notices and updates from FIZI FC.
        </p>

        {!announcements || announcements.length === 0 ? (
          <div className="mt-8 rounded-xl border border-white/10 bg-[#0b192a] p-6 sm:mt-10 sm:p-8">
            <h3 className="text-xl font-black leading-snug sm:text-2xl">
              NO ANNOUNCEMENTS AT THE MOMENT
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Check back soon for the latest updates from the club.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:mt-10 md:grid-cols-2 lg:grid-cols-3">
            {announcements.map((announcement) => (
              <a
                key={announcement.id}
                href="#announcements"
                className="group rounded-xl border border-white/10 bg-[#0b192a] p-6 transition hover:-translate-y-1 hover:border-yellow-400/50 sm:p-7"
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
      <section
        id="teams"
        className="border-y border-white/10 bg-[#0b192a]"
      >
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-6 sm:py-20">
          {/* SECTION HEADER */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
                OUR TEAMS
              </p>

              <h2 className="mt-3 text-3xl font-black sm:text-5xl">
                REPRESENT THE BADGE.
              </h2>

              <p className="mt-3 text-sm text-slate-400 sm:mt-4 sm:text-base">
                Two teams. One club. One family.
              </p>
            </div>

            <p className="hidden text-xs font-black tracking-widest text-slate-500 sm:block">
              FIZI FC · 2027 SEASON
            </p>
          </div>

          {/* TEAM CARDS */}
          <div className="mt-8 grid gap-5 sm:mt-12 sm:gap-6 md:grid-cols-2">

            {/* SENIORS */}
            <a
              href="#fixtures"
              className="group relative isolate aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-[#07111f] transition duration-500 hover:-translate-y-1 hover:border-yellow-400/60 sm:aspect-[5/4] lg:aspect-[4/3]"
            >
              <img
                src="/fizi-seniors-promotion.jpg"
                alt="FIZI FC Seniors"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#040b13] via-[#07111f]/35 to-black/10" />

              <div className="absolute left-5 top-5 sm:left-7 sm:top-7">
                <span className="rounded-md border border-yellow-400/40 bg-black/40 px-3 py-2 text-[10px] font-black tracking-widest text-yellow-400 backdrop-blur-sm">
                  FIRST TEAM · 01
                </span>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-400 sm:text-xs">
                  THE FIRST TEAM
                </p>

                <h3 className="mt-2 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl lg:text-6xl">
                  SENIORS.
                </h3>

                <div className="mt-4 flex items-center justify-between border-t border-white/20 pt-4">
                  <span className="text-xs font-black tracking-widest text-white sm:text-sm">
                    EXPLORE SENIORS
                  </span>

                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-xl text-white transition group-hover:border-yellow-400 group-hover:bg-yellow-400 group-hover:text-black">
                    →
                  </span>
                </div>
              </div>
            </a>

            {/* RESERVES */}
            <a
              href="#fixtures"
              className="group relative isolate aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-[#07111f] transition duration-500 hover:-translate-y-1 hover:border-yellow-400/60 sm:aspect-[5/4] lg:aspect-[4/3]"
            >
              <img
                src="/fizi-reserves-team.jpg"
                alt="FIZI FC Reserves"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#040b13] via-[#07111f]/35 to-black/10" />

              <div className="absolute left-5 top-5 sm:left-7 sm:top-7">
                <span className="rounded-md border border-yellow-400/40 bg-black/40 px-3 py-2 text-[10px] font-black tracking-widest text-yellow-400 backdrop-blur-sm">
                  DEVELOPMENT TEAM · 02
                </span>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-400 sm:text-xs">
                  THE DEVELOPMENT TEAM
                </p>

                <h3 className="mt-2 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl lg:text-6xl">
                  RESERVES.
                </h3>

                <div className="mt-4 flex items-center justify-between border-t border-white/20 pt-4">
                  <span className="text-xs font-black tracking-widest text-white sm:text-sm">
                    EXPLORE RESERVES
                  </span>

                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-xl text-white transition group-hover:border-yellow-400 group-hover:bg-yellow-400 group-hover:text-black">
                    →
                  </span>
                </div>
              </div>
            </a>

          </div>
        </div>
      </section>

      {/* SPONSORS */}
 
      {/* SPONSORS */}
      <section
        id="sponsors"
        className="mx-auto max-w-7xl px-5 py-14 sm:px-6 sm:py-20"
      >
        {/* SECTION HEADER */}
        <div>
          <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
            OUR PARTNERS
          </p>

          <h2 className="mt-3 text-3xl font-black sm:text-5xl">
            POWERED BY OUR COMMUNITY.
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:mt-5 sm:text-base">
            We are proud to work alongside businesses and community
            partners who support our players, our club and our journey.
          </p>
        </div>

        {/* SPONSORSHIP TIERS */}
        <div className="mt-8 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {[
            {
              name: "PRINCIPAL PARTNER",
              number: "01",
              description: "Our leading club partner.",
            },
            {
              name: "CLUB PARTNER",
              number: "02",
              description: "Supporting our teams and season.",
            },
            {
              name: "COMMUNITY PARTNER",
              number: "03",
              description: "Backing football and our community.",
            },
          ].map((partner) => (
            <div
              key={partner.number}
              className="group relative flex min-h-[180px] flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#0b192a] p-6 transition duration-300 hover:border-yellow-400/60 sm:min-h-[220px] sm:p-8"
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-black tracking-[0.2em] text-yellow-400 sm:text-xs">
                  {partner.name}
                </p>

                <span className="text-sm font-black text-white/20">
                  {partner.number}
                </span>
              </div>

              {/* FUTURE SPONSOR LOGO */}
              <div className="flex flex-1 items-center justify-center py-6">
                <div className="flex h-20 w-full items-center justify-center rounded-lg border border-dashed border-white/10 bg-[#07111f]/60 transition group-hover:border-yellow-400/30">
                  <p className="text-xs font-bold tracking-widest text-slate-500">
                    SPONSOR LOGO
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-500">
                {partner.description}
              </p>
            </div>
          ))}
        </div>

        {/* SPONSORSHIP CALL TO ACTION */}
        <a
          href="mailto:fizifc.adelaide@gmail.com?subject=FIZI%20FC%20Sponsorship%20Enquiry"
          className="group relative mt-8 block overflow-hidden rounded-2xl bg-yellow-400 p-7 text-black transition duration-300 hover:bg-yellow-300 sm:mt-12 sm:p-12 lg:p-14"
        >
          <div className="relative z-10 max-w-3xl">
            <p className="text-[10px] font-black tracking-[0.3em] text-black/60 sm:text-xs">
              PARTNER WITH FIZI FC
            </p>

            <h3 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">
              GROW WITH
              <br />
              OUR CLUB.
            </h3>

            <p className="mt-4 max-w-xl text-sm leading-7 text-black/70 sm:mt-5 sm:text-base">
              Support local football, connect with our community
              and become part of the FIZI FC journey.
            </p>

            <span className="mt-7 inline-flex items-center gap-3 rounded-md bg-[#07111f] px-6 py-4 text-xs font-black text-white transition group-hover:bg-black sm:mt-8 sm:px-8">
              BECOME A SPONSOR
              <span className="text-lg">→</span>
            </span>
          </div>

          <span className="pointer-events-none absolute -bottom-16 -right-8 hidden text-[230px] font-black leading-none text-black/[0.04] lg:block">
            FC
          </span>
        </a>
      </section>


      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#040b13]">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">

            {/* CLUB BRAND */}
            <div className="sm:col-span-2 lg:col-span-1">
              <a href="#home" className="inline-flex items-center gap-3">
                <img
                  src="/fizi-logo.png"
                  alt="FIZI FC Crest"
                  className="h-14 w-14 object-contain"
                />

                <h2 className="text-2xl font-black tracking-tight">
                  FIZI <span className="text-yellow-400">FC.</span>
                </h2>
              </a>

              <p className="mt-6 max-w-sm text-sm leading-7 text-slate-400">
                United by passion. Driven by ambition. One club, one
                community, one family.
              </p>

              <p className="mt-6 text-xs font-black tracking-[0.2em] text-yellow-400">
                ONE CLUB. ONE FAMILY.
              </p>
            </div>

            {/* EXPLORE */}
            <div>
              <h3 className="text-xs font-black tracking-[0.2em] text-yellow-400">
                EXPLORE
              </h3>

              <div className="mt-6 flex flex-col gap-4 text-sm text-slate-400">
                <a href="#about" className="transition hover:translate-x-1 hover:text-yellow-400">
                  About FIZI FC
                </a>
                <a href="#teams" className="transition hover:translate-x-1 hover:text-yellow-400">
                  Our Teams
                </a>
                <a href="#fixtures" className="transition hover:translate-x-1 hover:text-yellow-400">
                  Fixtures & Results
                </a>
                <a href="#news" className="transition hover:translate-x-1 hover:text-yellow-400">
                  Latest News
                </a>
                <a href="#announcements" className="transition hover:translate-x-1 hover:text-yellow-400">
                  Announcements
                </a>
                <a href="#sponsors" className="transition hover:translate-x-1 hover:text-yellow-400">
                  Our Sponsors
                </a>
              </div>
            </div>

            {/* MEMBERS */}
            <div>
              <h3 className="text-xs font-black tracking-[0.2em] text-yellow-400">
                MEMBERS
              </h3>

              <div className="mt-6 flex flex-col gap-4 text-sm text-slate-400">
                <a href="/members/login" className="transition hover:translate-x-1 hover:text-yellow-400">
                  Members Login
                </a>
                <a href="/register" className="transition hover:translate-x-1 hover:text-yellow-400">
                  Register with FIZI FC
                </a>
                <a
                  href="/members/dashboard/documents/library"
                  className="transition hover:translate-x-1 hover:text-yellow-400"
                >
                  Document Library
                </a>
              </div>
            </div>

            {/* CONTACT */}
            <div>
              <h3 className="text-xs font-black tracking-[0.2em] text-yellow-400">
                CONTACT
              </h3>

              <div className="mt-6 space-y-5 text-sm text-slate-400">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Location
                  </p>
                  <p className="mt-2">Adelaide, South Australia</p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Email
                  </p>
                  <a
                    href="mailto:fizifc.adelaide@gmail.com"
                    className="mt-2 block break-all transition hover:text-yellow-400"
                  >
                    fizifc.adelaide@gmail.com
                  </a>
                </div>

                <a
                  href="mailto:fizifc.adelaide@gmail.com?subject=FIZI%20FC%20Enquiry"
                  className="inline-flex items-center gap-3 rounded-md border border-white/15 px-5 py-3 text-xs font-black text-white transition hover:border-yellow-400 hover:text-yellow-400"
                >
                  GET IN TOUCH <span>→</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* COPYRIGHT */}
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-7 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} FIZI FC. All rights reserved.
            </p>

            <a
              href="#home"
              className="text-xs font-black tracking-widest text-slate-400 transition hover:text-yellow-400"
            >
              BACK TO TOP ↑
            </a>

            <p className="text-xs font-black tracking-widest text-yellow-400">
              ONE CLUB. ONE FAMILY.
            </p>
          </div>
        </div>
      </footer>
      </main>
    );
}