
"use client";

import { useEffect, useRef, useState } from "react";

const navigation = [
  ["HOME", "#home"],
  ["CLUB", "#about"],
  ["TEAMS", "#teams"],
  ["MATCH CENTRE", "#fixtures"],
  ["NEWS", "#latest-stories"],
  ["ANNOUNCEMENTS", "#announcements"],
  ["SPONSORS", "#sponsors"],
];

export default function SiteHeader() {
  const [headerVisible, setHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);
  const menuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const closeMobileMenu = () => {
      if (menuRef.current) {
        menuRef.current.open = false;
      }
    };

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const menuOpen = menuRef.current?.open ?? false;

      if (currentScrollY <= 80 || menuOpen) {
        setHeaderVisible(true);
      } else if (currentScrollY < lastScrollY.current - 5) {
        setHeaderVisible(true);
      } else if (currentScrollY > lastScrollY.current + 5) {
        setHeaderVisible(false);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("hashchange", closeMobileMenu);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("hashchange", closeMobileMenu);
    };
  }, []);

  const handleMobileNavigation = (link: string) => {
    // Close the native dropdown first.
    if (menuRef.current) {
      menuRef.current.open = false;
    }

    // Navigate after the menu has closed.
    window.setTimeout(() => {
      window.location.hash = link;
    }, 100);
  };

  return (
    <header
      className={`sticky top-0 z-[9999] w-full border-b border-white/10 bg-[#07111f]/95 backdrop-blur-xl transition-transform duration-300 ease-in-out ${
        headerVisible ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6 sm:py-4">

        {/* FIZI FC LOGO */}
        <a
          href="#home"
          onClick={() => {
            if (menuRef.current) {
              menuRef.current.open = false;
            }
          }}
          className="flex shrink-0 items-center gap-2 sm:gap-3"
        >
          <img
            src="/fizi-logo.png"
            alt="FIZI FC Crest"
            className="h-11 w-11 object-contain sm:h-12 sm:w-12"
          />

          <span className="text-xl font-black tracking-tight sm:text-2xl">
            FIZI <span className="text-yellow-400">FC.</span>
          </span>
        </a>

        {/* DESKTOP NAVIGATION */}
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

        {/* MEMBERS LOGIN */}
        <a
          href="/members/login"
          className="ml-auto shrink-0 rounded-md bg-yellow-400 px-3 py-3 text-[10px] font-black text-black transition hover:bg-yellow-300 sm:px-5 sm:text-xs lg:ml-0"
        >
          MEMBERS LOGIN
        </a>

        {/* NATIVE MOBILE MENU */}
        <details
          ref={menuRef}
          className="group relative z-[10000] shrink-0 lg:hidden"
        >
          <summary
            aria-label="Toggle navigation menu"
            className="flex h-11 w-11 cursor-pointer list-none touch-manipulation items-center justify-center rounded-md border border-white/20 bg-[#07111f] text-white [&::-webkit-details-marker]:hidden"
          >
            <span className="flex flex-col items-center justify-center gap-1.5">
              <span className="h-0.5 w-6 bg-current transition-all duration-200 group-open:translate-y-2 group-open:rotate-45" />
              <span className="h-0.5 w-6 bg-current transition-all duration-200 group-open:opacity-0" />
              <span className="h-0.5 w-6 bg-current transition-all duration-200 group-open:-translate-y-2 group-open:-rotate-45" />
            </span>
          </summary>

{/* MOBILE DROPDOWN */}
<nav className="absolute right-0 top-full mt-3 w-[calc(100vw-32px)] max-w-sm overflow-hidden rounded-lg border border-white/10 bg-[#0b192a] px-5 py-2 shadow-2xl">
  {navigation.map(([label, link]) => (
    <a
      key={label}
      href={link}
      onClick={(event) => {
        event.preventDefault();

        const details = event.currentTarget.closest("details");

        if (details) {
          details.open = false;
          alert(`Menu open state: ${details.open}`);
        }

        window.location.hash = link;
      }}
      className="block border-b border-white/5 py-4 text-sm font-black tracking-wider text-slate-200 transition hover:text-yellow-400 last:border-b-0"
    >
      {label}
    </a>
  ))}
</nav>
        </details>

      </div>
    </header>
  );
}
