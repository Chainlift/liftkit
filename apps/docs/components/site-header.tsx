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
    // A grid (logo, page links, actions): the page links are centered, and the actions sit at the right edge
    <div>
      <div
        className="site-header-wide p-xs display-grid items-center gap-md "
        style={{ gridTemplateColumns: "minmax(auto, 1fr) auto minmax(auto, 1fr)" }}
      >
        <NavigationMenu>
          <NavigationMenuList className="gap-sm justify-between">
            <NavigationMenuItem>
              <NavigationMenuLink
                aria-label="LiftKit home"
                className="flex flex-col  gap-xs color-onsurface items-start"
                render={<NextLink href="/" />}
              >
                <div className="flex items-center gap-sm">
                  <LiftKitLogo className="h-md" />{" "}
                  <Badge fontClass="caption" color="surfacecontainerhighest" startIcon="rocket" label="v2.0.0-alpha" />
                </div>
                <NavbarSlogan />
              </NavigationMenuLink>
            </NavigationMenuItem>

          </NavigationMenuList>
        </NavigationMenu>

        {/* The page links, centered in the middle column */}
        <NavigationMenu style={{ justifySelf: "center" }}>
          <NavigationMenuList className="gap-sm justify-between">
            {PAGES.map(({ label, href, isActive }) => (
              <NavigationMenuItem key={href}>
                <NavigationMenuLink active={isActive(pathname)} render={<NextLink href={href} />}>
                  {label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="flex-h items-center gap-md" style={{ justifySelf: "end" }}>
          {children}
          <Separator orientation="vertical" className="h-md" />
          <ColorModeSwitch />
          <RandomThemeButton />
          <Separator orientation="vertical" className="h-md" />
          <Button
            variant="text"
            color="primary"
            startIcon="github"
            label="GitHub"
            render={<a href="https://github.com/Chainlift/liftkit" target="_blank" rel="noopener noreferrer" />}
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
