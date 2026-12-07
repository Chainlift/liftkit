"use client";

import { useEffect, useState } from "react";
import { useTheme } from "./theme-context";
import type { Scheme } from "./types";

/** The scheme being shown and edited: the locked Color scheme, else the forced color mode, else the system's preference. */
export function useScheme(): Scheme {
  const { state } = useTheme();
  const [systemDark, setSystemDark] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  if (state.colorScheme !== "system") return state.colorScheme;
  if (state.colorMode !== "system") return state.colorMode;
  return systemDark ? "dark" : "light";
}
