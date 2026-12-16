"use client";

import NextLink from "next/link";
import { useLayoutEffect, useRef } from "react";
import { SiteMobileMenu } from "@/components/site-mobile-menu";
import "./site-header.css";
import { usePathname } from "next/navigation";
import { LiftKitLogo } from "@/components/liftkit-logo";
import { ColorModeSwitch } from "@/components/color-mode-switch";
import { RandomThemeButton } from "@/components/random-theme-button";
import { NavbarSlogan } from "@/components/random-slogan";
import { CustomizePanelButton } from "@/components/customize-panel-button";
import type { NavSidebar } from "@/app/docs/lib/nav-sidebar";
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
    label: "Customize",
    href: "/customize",
    isActive: (p) => p.startsWith("/customize"),
  },
];

/**
 * Site-wide top navigation, shared by every page. The padding around it is part of it, so it matches everywhere.
 * `children` render before the social links (the page passes the search in, since it needs server-side data).
 */
export function SiteHeader({
  children,
  nav,
}: {
  children?: React.ReactNode;
  /** The docs sidebar's sections. On narrow screens the sidebar is hidden and they appear in the mobile menu instead. */
  nav?: React.ComponentProps<typeof NavSidebar>["nav"];
}) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLDivElement>(null);

  // Publish the header's height as --site-header-height, so the sticky sidebars on the docs pages can sit below it.
  // It's measured because the height follows the theme's scale factor and changes between the wide and narrow header.
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const root = document.documentElement;
    const publish = () => root.style.setProperty("--site-header-height", `${header.offsetHeight}px`);
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(header);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--site-header-height");
    };
  }, []);

  // The home link's contents: the logo with the version badge, and the slogan under them. The wide header wraps it in a
  // navigation link and the mobile menu in a link that closes the sheet.
  const homeLinkContent = (
    <>
      <div className="flex items-center gap-sm">
        <LiftKitLogo className="h-md" />{" "}
        <Badge fontClass="caption" color="surfacecontainerhighest" startIcon="rocket" label="v2.0.0-alpha.1" />
      </div>
      <NavbarSlogan />
    </>
  );

  return (
    // A grid (logo, page links, actions): the page links are centered, and the actions sit at the right edge
    <div ref={headerRef} className={pathname === "/" ? "site-header site-header-home" : "site-header"}>
      <div
        className="site-header-wide px-xs py-sm display-grid items-center gap-md "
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
                {homeLinkContent}
              </NavigationMenuLink>
            </NavigationMenuItem>

          </NavigationMenuList>
        </NavigationMenu>

        {/* The page links, centered in the middle column */}
        <NavigationMenu className="py-xs" style={{ justifySelf: "center" }}>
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
        <SiteMobileMenu
          pages={PAGES.map(({ label, href }) => ({ label, href }))}
          search={children}
          docsNav={nav}
          homeLink={homeLinkContent}
          // On /customize the sidebar panel is hidden at this width, so its dialog opens from here
          extraActions={pathname.startsWith("/customize") ? <CustomizePanelButton /> : undefined}
        />
      </div>
    </div>
  );
}
