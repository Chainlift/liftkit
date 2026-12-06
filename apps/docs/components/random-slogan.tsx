"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SLOGANS } from "@/content/slogans";
import { WaveText } from "@/components/wave-text";
import "./random-slogan.css";

const STORAGE_KEY = "lk-slogans-seen-v1";

/**
 * Picks the next slogan so that every one is shown once before any repeats. The ones already shown in this round are
 * kept in localStorage; when they've all been shown, a new round starts, and it never opens with the slogan that just
 * ended the last round. Slogans that were edited or removed since are ignored, and new ones join the round. Without
 * localStorage (private browsing, blocked storage) it falls back to a plain random pick.
 */
function pickSlogan(slogans: string[]): string {
  let seen: string[] = [];
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "null",
    );
    if (Array.isArray(parsed))
      seen = parsed.filter(
        (item): item is string =>
          typeof item === "string" && slogans.includes(item),
      );
  } catch {
    // unreadable or unavailable: start a fresh round
  }

  let pool = slogans.filter((slogan) => !seen.includes(slogan));
  if (pool.length === 0) {
    const last = seen[seen.length - 1];
    pool =
      slogans.length > 1
        ? slogans.filter((slogan) => slogan !== last)
        : slogans;
    seen = [];
  }

  const choice = pool[Math.floor(Math.random() * pool.length)];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...seen, choice]));
  } catch {
    // can't remember it; the next visit just picks again
  }
  return choice;
}

/** The slogan picked for the current route. Module-level, so every component on the route shares the one pick. */
let routeSlogan: { pathname: string; slogan: string } | null = null;

/**
 * The slogan for the current route, picked in the browser: null until it's picked (and on the server). Each new route
 * uses up one slogan from the round (see pickSlogan); every component on that route, such as the header and the home
 * page hero, shows that same one.
 */
export function useSlogan(): string | null {
  const pathname = usePathname();
  const [slogan, setSlogan] = useState<string | null>(null);

  useEffect(() => {
    if (SLOGANS.length === 0) return;
    if (routeSlogan?.pathname !== pathname) routeSlogan = { pathname, slogan: pickSlogan(SLOGANS) };
    // Picked on the client only, so the server and first client render match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSlogan(routeSlogan.slogan);
  }, [pathname]);

  return slogan;
}

/**
 * The home page slogan: the next line from content/slogans.ts on every page load (every slogan once before any
 * repeats, see pickSlogan), with balanced lines (random-slogan.css).
 *
 * The site is statically built, so the choice has to happen in the browser. The first slogan is in the built HTML
 * (for crawlers and no-JS visitors) but stays hidden until the slogan is picked after load, which avoids a flash
 * of the wrong slogan.
 */
export function RandomSlogan({ className }: { className?: string }) {
  const slogan = useSlogan();

  if (SLOGANS.length === 0) return null;

  return (
    <h1
      className={`random-slogan ${className ?? ""}`}
      style={slogan === null ? { visibility: "hidden" } : undefined}
    >
      {slogan ?? SLOGANS[0]}
    </h1>
  );
}

/**
 * The slogan in the middle of the navbar, on every page: one line, with the wave rolling through it, cut with an
 * ellipsis when the navbar is too narrow. Hidden until picked, like the home one, but it keeps its space.
 */
export function NavbarSlogan() {
  const slogan = useSlogan();

  if (SLOGANS.length === 0) return null;

  return (
    <div
      className="navbar-slogan caption color-onsurfacelow"
      title={slogan ?? undefined}
      style={slogan === null ? { visibility: "hidden" } : undefined}
    >
      <WaveText>{slogan ?? SLOGANS[0]}</WaveText>
    </div>
  );
}
