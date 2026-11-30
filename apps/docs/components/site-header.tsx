"use client";

import NextLink from "next/link";
import { SiteMobileMenu } from "@/components/site-mobile-menu";
import "./site-header.css";
import { usePathname } from "next/navigation";
import { LiftKitLogo } from "@/components/liftkit-logo";
import { ColorModeSwitch } from "@/components/color-mode-switch";
import { RandomThemeButton } from "@/components/random-theme-button";
import { NavbarSlogan } from "@/components/random-slogan";
import {
  Badge,
  Button,
  Separator,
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
    label: "Customizer",
    href: "/customizer",
    isActive: (p) => p.startsWith("/customizer"),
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
        className="site-header-wide p-xs display-grid items-center gap-md "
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

        {/* The middle column: the slogan, centered in the space the links and actions leave, ellipsized when it's tight */}
        <div className="site-header-slogan" style={{ minWidth: 0 }}>
          <NavbarSlogan />
        </div>

        <div className="flex-h items-center gap-sm" style={{ justifySelf: "end" }}>
          {children}
          <RandomThemeButton />
          <ColorModeSwitch />

          <Button
            variant="text"
            startIcon="github"
            label="GitHub"
            render={<a href="https://github.com/Chainlift/liftkit" />}
            nativeButton={false}
          />
        </div>
      </div>

      {/* Below 992px the links above are hidden and this menu takes their place */}
      <div className="site-header-narrow">
        <SiteMobileMenu pages={PAGES.map(({ label, href }) => ({ label, href }))} search={children} />
      </div>
    </div>
  );
}
