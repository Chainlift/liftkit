"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { LiftKitLogo } from "@/components/liftkit-logo";
import { ColorModeSwitch } from "@/components/color-mode-switch";
import { RandomThemeButton } from "@/components/random-theme-button";
import { NavbarSlogan } from "@/components/random-slogan";
import {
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
  {
    label: "Garrett Mack on LinkedIn",
    href: "https://www.linkedin.com/in/garrettmack/",
    iconName: "linkedin",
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
    <div
      className="p-md display-grid items-center gap-md"
      style={{ gridTemplateColumns: "auto minmax(0, 1fr) auto" }}
    >
      <NavigationMenu>
        <NavigationMenuList className="gap-sm">
          <NavigationMenuItem>
            <NavigationMenuLink
              active={pathname === "/"}
              aria-label="LiftKit home"
              className="flex items-center color-onsurface"
              render={<NextLink href="/" />}
            >
              <LiftKitLogo className="h-md" />
            </NavigationMenuLink>
          </NavigationMenuItem>
          {PAGES.map(({ label, href, isActive }) => (
            <NavigationMenuItem key={href}>
              <NavigationMenuLink
                active={isActive(pathname)}
                render={<NextLink href={href} />}
              >
                {label}
              </NavigationMenuLink>
            </NavigationMenuItem>
          ))}
        </NavigationMenuList>
      </NavigationMenu>
      {/* The home page shows the slogan large, so only the other pages put it here */}
      <div className="text-align-center" style={{ minWidth: 0 }}>
        {pathname !== "/" && <NavbarSlogan />}
      </div>
      <div
        className="flex-h items-center gap-xs"
        style={{ justifySelf: "end" }}
      >
        {children}
        <RandomThemeButton />
        <ColorModeSwitch />
        {SOCIALS.map(({ label, href, iconName }) => (
          <IconButton
            key={href}
            variant="text"
            iconName={iconName}
            style={
              { "--lk-btn-fg": "var(--lk-onsurface)" } as React.CSSProperties
            }
            aria-label={label}
            nativeButton={false}
            render={<a href={href} target="_blank" rel="noopener noreferrer" />}
          />
        ))}
      </div>
    </div>
  );
}
