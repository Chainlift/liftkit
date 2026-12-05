"use client";

import type { ReactNode } from "react";
import { IconProvider } from "liftkit";
import { customIcons } from "@/lib/custom-icons";

/** A client component, because the icons are functions and can't be passed from the server layout as props. */
export function AppIconProvider({ children }: { children: ReactNode }) {
  return <IconProvider icons={customIcons}>{children}</IconProvider>;
}
