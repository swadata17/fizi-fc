
const teams = [
  { name: "SENIORS", description: "Our First Team", number: "01" },
  { name: "RESERVES", description: "Our Development Team", number: "02" },
];

const navigation = [
  ["HOME", "#home"],
  ["ABOUT", "#about"],
  ["TEAMS", "#teams"],
  ["FIXTURES", "#fixtures"],
  ["NEWS", "#news"],
  ["SPONSORS", "#sponsors"],
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07111f]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="#home" className="flex items-center gap-3">
 <img
  src="/fizi-logo.png"
  alt="FIZI FC Official Crest"
  width={56}
  height={56}
  style={{ display: "block", width: "56px", height: "56px", objectFit: "contain" }}
/>
  <span className="text-2xl font-black tracking-tighter">
    FIZI<span className="text-yellow-400"> FC.</span>
  </span>
</a>

          <nav className="hidden gap-7 md:flex">
            {navigation.map(([label, link]) => (
              <a
                key={label}
                href={link}
                className="text-xs font-bold tracking-widest text-slate-300 transition hover:text-yellow-400"
              >
                {label}
              </a>
            ))}
          </nav>

          <a
           href="/members/login"
            className="rounded-md bg-yellow-400 px-4 py-3 text-xs font-black text-slate-950 transition hover:bg-yellow-300"
          >
            MEMBERS LOGIN
          </a>
        </div>
      </header>

      <section
        id="home"
        className="relative overflow-hidden border-b border-white/10"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_30%,rgba(30,100,180,0.3),transparent_55%)]" />

       <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-6 py-28 md:grid-cols-[1.2fr_0.8fr] md:py-40">
          <div>
            <p className="mb-6 text-sm font-black tracking-[0.3em] text-yellow-400">
              ADELAIDE • SOUTH AUSTRALIA
            </p>

            <h1 className="text-5xl font-black leading-[0.95] tracking-tighter sm:text-6xl lg:text-7xl xl:text-8xl">
              MORE THAN
              <br />
              A FOOTBALL
              <br />
              <span className="text-yellow-400">CLUB.</span>
            </h1>

            <p className="mt-8 max-w-lg text-lg leading-relaxed text-slate-300">
              United by passion. Driven by ambition.
              One club, one community, one family.
              Welcome to FIZI FC.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="#teams"
                className="rounded-md bg-yellow-400 px-7 py-4 font-black text-slate-950 transition hover:bg-yellow-300"
              >
                EXPLORE OUR CLUB →
              </a>

              <a
                href="#fixtures"
                className="rounded-md border border-white/30 px-7 py-4 font-bold transition hover:bg-white/10"
              >
                MATCH CENTRE
              </a>
            </div>
          </div>

          <div className="relative flex min-h-80 items-center justify-center">
  <img
    src="/fizi-logo.png"
    alt="Official FIZI FC Crest"
    width={450}
    height={450}
    className="relative z-10 h-auto w-64 object-contain drop-shadow-2xl md:w-80 lg:w-96"
  />
</div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-6 py-20">
        <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
          OUR IDENTITY
        </p>
        <h2 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">
          ONE CLUB. ONE FAMILY.
        </h2>
        <p className="mt-6 max-w-2xl leading-8 text-slate-400">
          FIZI FC is built on teamwork, commitment, respect and community.
          We strive to compete, develop players and create opportunities
          for everyone who represents our club.
        </p>
        <div className="relative mt-16 w-full overflow-hidden">
  <img
    src="/fizi-squad-blue.jpg"
    alt="FIZI FC Seniors and Reserves squad"
  className="block h-auto w-full object-contain"
  />

  <div className="absolute inset-0 bg-gradient-to-r from-[#07111f]/90 via-[#07111f]/50 to-transparent" />

 <div className="absolute inset-0 flex items-end pb-8 md:pb-12">
    <div className="mx-auto w-full max-w-7xl px-6">
      <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
        FIZI FOOTBALL CLUB
      </p>

      <h2 className="mt-5 whitespace-nowrap text-4xl font-black leading-tight text-white md:text-7xl">
  ONE CLUB. ONE FAMILY.
</h2>

      <p className="mt-6 text-lg font-medium text-white md:text-xl">
        United by passion. Driven by ambition.
      </p>
    </div>
  </div>
</div>
      </section>

      <section id="teams" className="border-y border-white/10 bg-[#0b192a]">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
            OUR TEAMS
          </p>
          <h2 className="mt-4 text-4xl font-black md:text-5xl">
            REPRESENT THE BADGE.
          </h2>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {teams.map((team) => (
              <div
                key={team.name}
                className="rounded-xl border border-white/10 bg-[#07111f] p-9 transition hover:border-yellow-400/50"
              >
                <p className="text-sm font-bold text-yellow-400">
                  TEAM {team.number}
                </p>
                <h3 className="mt-5 text-4xl font-black">
                  {team.name}
                </h3>
                <p className="mt-3 text-slate-400">
                  {team.description}
                </p>
                <a
                  href="#fixtures"
                  className="mt-8 inline-block text-sm font-black text-yellow-400"
                >
                  EXPLORE TEAM →
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="fixtures" className="mx-auto max-w-7xl px-6 py-20">
        <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
          MATCH CENTRE
        </p>
        <h2 className="mt-4 text-4xl font-black">FIXTURES & RESULTS.</h2>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {teams.map((team) => (
            <div
              key={team.name}
              className="rounded-xl border border-white/10 bg-[#0b192a] p-8"
            >
              <p className="text-sm font-black text-yellow-400">
                {team.name}
              </p>
              <h3 className="mt-5 text-2xl font-bold">
                Fixtures coming soon
              </h3>
              <p className="mt-3 text-sm text-slate-400">
                Official match schedules and results will be published here.
              </p>
            </div>
          ))}
        </div>
      </section>

     
<section id="news" className="border-y border-white/10 bg-[#0b192a]">
  <div className="mx-auto max-w-7xl px-6 py-20">
    <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
      LATEST UPDATES
    </p>

    <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <h2 className="text-4xl font-black md:text-5xl">
          FROM THE CLUB.
        </h2>
        <p className="mt-4 text-slate-400">
          The latest news, achievements and stories from FIZI FC.
        </p>
      </div>

      <p className="text-sm font-bold uppercase tracking-widest text-yellow-400">
        FIZI FC NEWSROOM
      </p>
    </div>

    <div className="mt-12 grid gap-8 md:grid-cols-2">

      {/* NEWS CARD 1 */}
      <article className="overflow-hidden rounded-xl border border-white/10 bg-[#07111f] transition duration-300 hover:-translate-y-1 hover:border-yellow-400/50">
        <div className="relative aspect-[16/9] overflow-hidden">
          <div className="absolute inset-0">
  <img
    src="/fizi-reserves-poster.png"
    alt="2026 Reserves Champions poster"
    className="reserves-slide reserves-slide-1"
  />
  <img
    src="/fizi-reserves-team.jpg"
    alt="FIZI FC Reserves team"
    className="reserves-slide reserves-slide-2"
  />
  <img
    src="/fizi-reserves-champions.jpg"
    alt="FIZI FC Reserves celebrating their trophy"
    className="reserves-slide reserves-slide-3"
  />
</div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#07111f]/70 to-transparent" />
          <span className="absolute bottom-4 left-5 rounded bg-yellow-400 px-3 py-1 text-xs font-black uppercase tracking-wider text-black">
            Club Achievement
          </span>
        </div>

        <div className="p-7">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
            2026 SEASON
          </p>
          <h3 className="mt-3 text-2xl font-black text-white">
            RESERVES ARE LEAGUE CHAMPIONS.
          </h3>
          <p className="mt-4 leading-7 text-slate-400">
            A season to remember. Congratulations to our Reserves
            on winning the 2026 league title. A fantastic achievement
            for the players, coaching staff and everyone involved.
          </p>
        </div>
      </article>

      {/* NEWS CARD 2 */}
      <article className="overflow-hidden rounded-xl border border-white/10 bg-[#07111f] transition duration-300 hover:-translate-y-1 hover:border-yellow-400/50">
        <div className="relative aspect-[16/9] overflow-hidden">
          <img
           src="/fizi-seniors-promotion.jpg"
            alt="FIZI FC players"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07111f]/70 to-transparent" />
          <span className="absolute bottom-4 left-5 rounded bg-yellow-400 px-3 py-1 text-xs font-black uppercase tracking-wider text-black">
            Club Milestone
          </span>
        </div>

        <div className="p-7">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
            2026 SEASON
          </p>
          <h3 className="mt-3 text-2xl font-black text-white">
            FIZI FC PROMOTED TO DIVISION TWO.
          </h3>
          <p className="mt-4 leading-7 text-slate-400">
            Another important milestone in our club's journey.
            Following a victory in the promotion playoff final,
            FIZI FC secured promotion to Division Two.
          </p>
        </div>
      </article>

    </div>

    <div className="mt-12 border-t border-white/10 pt-8 text-center">
      <p className="text-sm text-slate-400">
        United by passion. Driven by ambition.
      </p>
    </div>
  </div>
</section>


      
<section id="sponsors" className="border-y border-white/10 bg-[#07111f]">
  <div className="mx-auto max-w-7xl px-6 py-20">

    <p className="text-sm font-black tracking-[0.3em] text-yellow-400">
      OUR PARTNERS
    </p>

    <h2 className="mt-4 text-4xl font-black md:text-5xl">
      POWERED BY OUR COMMUNITY.
    </h2>

    <p className="mt-6 max-w-2xl leading-7 text-slate-400">
      We are proud to work alongside businesses and community
      partners who support our players, our club and our journey.
    </p>

    {/* MAIN SPONSOR */}
    <div className="mt-14 rounded-xl border border-yellow-400/40 bg-[#0b192a] p-8 text-center md:p-12">
      <p className="text-xs font-black tracking-[0.3em] text-yellow-400">
        PRINCIPAL PARTNER
      </p>

      <div className="mx-auto mt-6 flex min-h-32 max-w-md items-center justify-center rounded-lg border border-dashed border-white/20 bg-[#07111f] p-6">
        <p className="text-sm font-bold tracking-widest text-slate-500">
          MAIN SPONSOR LOGO
        </p>
      </div>

      <p className="mt-5 text-sm text-slate-400">
        Your business could be featured here.
      </p>
    </div>

    {/* OTHER PARTNERS */}
    <div className="mt-12">
      <h3 className="text-xl font-black text-white">
        OUR CLUB PARTNERS
      </h3>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

        <div className="flex min-h-36 items-center justify-center rounded-xl border border-white/10 bg-[#0b192a] p-6">
          <div className="text-center">
            <p className="font-black text-slate-400">
              CLUB PARTNER
            </p>
            <p className="mt-2 text-xs text-slate-600">
              Sponsor logo
            </p>
          </div>
        </div>

        <div className="flex min-h-36 items-center justify-center rounded-xl border border-white/10 bg-[#0b192a] p-6">
          <div className="text-center">
            <p className="font-black text-slate-400">
              CLUB PARTNER
            </p>
            <p className="mt-2 text-xs text-slate-600">
              Sponsor logo
            </p>
          </div>
        </div>

        <div className="flex min-h-36 items-center justify-center rounded-xl border border-white/10 bg-[#0b192a] p-6">
          <div className="text-center">
            <p className="font-black text-slate-400">
              COMMUNITY PARTNER
            </p>
            <p className="mt-2 text-xs text-slate-600">
              Partner logo
            </p>
          </div>
        </div>

      </div>
    </div>

    {/* SPONSORSHIP INVITATION */}
    <div className="mt-16 rounded-xl bg-yellow-400 px-8 py-12 text-center md:px-16">
      <p className="text-sm font-black tracking-[0.3em] text-black/70">
        PARTNER WITH FIZI FC
      </p>

      <h3 className="mt-4 text-3xl font-black text-black md:text-4xl">
        GROW WITH OUR CLUB.
      </h3>

      <p className="mx-auto mt-5 max-w-2xl leading-7 text-black/80">
        Support local football, connect with our community and
        become part of the FIZI FC journey.
      </p>

      <p className="mt-8 text-sm font-black uppercase tracking-widest text-black">
        Sponsorship opportunities available
      </p>
    </div>

  </div>
</section>

      <footer id="members" className="border-t border-white/10 bg-[#040b13]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 py-12 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-black">
              FIZI<span className="text-yellow-400"> FC.</span>
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              United by passion. Driven by ambition.
            </p>
          </div>
          <div className="text-sm text-slate-500">
            © 2026 FIZI FC. All rights reserved.
          </div>
        </div>
      </footer>
    </main>
  );
}
