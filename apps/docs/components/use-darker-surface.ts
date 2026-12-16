"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/app/docs/theme-panel/theme-context";
import { useScheme } from "@/app/docs/theme-panel/use-scheme";

/** The surface tokens a nested panel can take, from lowest to highest container, then the dim and bright surfaces. */
const LADDER = [
  "surfacecontainerlowest",
  "surfacecontainerlow",
  "surfacecontainer",
  "surfacecontainerhigh",
  "surfacecontainerhighest",
  "surfacedim",
  "surfacebright",
] as const;
export type SurfaceToken = (typeof LADDER)[number];

/** The smallest step in lightness (L*, 0 to 100) that counts as a different surface: less than this doesn't show. */
const VISIBLE_STEP = 3;

/** The perceptual lightness (L*) of a theme color token, as it computes right now. */
function lightness(probe: HTMLElement, token: string): number {
  probe.style.backgroundColor = `var(--lk-${token})`;
  const computed = getComputedStyle(probe).backgroundColor;
  const numbers = computed.match(/-?[\d.]+/g)?.map(Number) ?? [0, 0, 0];
  // rgb() is 0 to 255; color(srgb ...) is 0 to 1
  const [r, g, b] = computed.startsWith("color(") ? numbers.slice(0, 3).map((c) => c * 255) : numbers.slice(0, 3);
  const linear = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const y = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
}

/**
 * Docs-only: the surface token to paint a panel that sits on `surface`, so it reads as one step darker than what's
 * behind it. A theme can set the surface ladder however it likes (Floptropica puts the lowest container lighter than the
 * surface), so the name can't be fixed: this measures the tokens as they compute now and picks the nearest one that is
 * darker by at least a visible step. If nothing is that much darker (the surface is already the darkest), it takes the
 * nearest one that is lighter by a visible step instead. It re-measures when the theme or the color scheme changes.
 */
export function useDarkerSurface(): SurfaceToken {
  const { state } = useTheme();
  const scheme = useScheme();
  const [token, setToken] = useState<SurfaceToken>("surfacecontainerlow");

  useEffect(() => {
    const probe = document.createElement("div");
    probe.style.display = "none";
    document.body.appendChild(probe);
    const parent = lightness(probe, "surface");
    const measured = LADDER.map((name) => ({ name, l: lightness(probe, name) }));
    probe.remove();

    const darker = measured.filter((item) => item.l <= parent - VISIBLE_STEP).sort((a, b) => b.l - a.l);
    const lighter = measured.filter((item) => item.l >= parent + VISIBLE_STEP).sort((a, b) => a.l - b.l);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the colors are only readable in the browser
    setToken((darker[0] ?? lighter[0])?.name ?? "surfacecontainerlow");
  }, [state, scheme]);

  return token;
}
