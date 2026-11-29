"use client";

import NextLink from "next/link";
import { GitHubGlyph } from "./github-glyph";
import { usePathname } from "next/navigation";
import { LiftKitLogo } from "@/components/liftkit-logo";
import { ColorModeSwitch } from "@/components/color-mode-switch";
import { RandomThemeButton } from "@/components/random-theme-button";
import { NavbarSlogan } from "@/components/random-slogan";
import {
  Badge,
  Separator,
  IconButton,
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "liftkit";

const SOCIALS: {
  label: string;
  href: string;
  iconName: "github" | "linkedin";
}[] = [
  {
    label: "LiftKit on GitHub",
    href: "https://github.com/Chainlift/liftkit",
    iconName: "github",
  },
];

const PAGES: {
  label: string;
  href: string;
  isActive: (pathname: string) => boolean;
}[] = [
  { label: "Docs", href: "/docs", isActive: (p) => p.startsWith("/docs") },
  {
    label: "Theme Generator",
    href: "/playground",
    isActive: (p) => p.startsWith("/playground"),
  },
];

/**
 * Site-wide top navigation, shared by every page. The padding around it is part of it, so it matches everywhere.
 * `children` render before the social links (the page passes the search in, since it needs server-side data).
 */
export function SiteHeader({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname();

  return (
    // A grid (links, slogan, actions): the slogan takes the middle and the actions sit at the right edge
    <div>
      <div
        className="p-xs display-grid items-center gap-md "
        style={{ gridTemplateColumns: "auto minmax(0, 1fr) auto" }}
      >
        <NavigationMenu>
          <NavigationMenuList className="gap-sm justify-between">
            <NavigationMenuItem>
              <NavigationMenuLink
                aria-label="LiftKit home"
                className="flex flex-col gap-xs color-onsurface"
                render={<NextLink href="/" />}
              >
                <LiftKitLogo className="h-md" />
              </NavigationMenuLink>
            </NavigationMenuItem>

            {PAGES.map(({ label, href, isActive }) => (
              <NavigationMenuItem key={href}>
                <NavigationMenuLink active={isActive(pathname)} render={<NextLink href={href} />}>
                  {label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="flex-h items-center gap-sm" style={{ justifySelf: "end" }}>
          {children}
          <RandomThemeButton />
          <ColorModeSwitch />

          <IconButton
            customGlyph={<GitHubGlyph width="1em" height="1em" aria-hidden="true" />}
            render={<a href="https://github.com/Chainlift/liftkit" />}
            nativeButton={false}
            showTooltip
            tooltipContent="GitHub"
            aria-label={"GitHub"}
          />
        </div>
      </div>
    </div>
  );
}
