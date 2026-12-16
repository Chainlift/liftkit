"use client";

import NextLink from "next/link";
import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import {
  Button,
  Card,
  Dialog,
  DialogClose,
  DialogPopup,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  GoldenBox,
  Icon,
  IconButton,
  Separator,
  StateLayer,
} from "liftkit";
import { ColorModeSwitch } from "@/components/color-mode-switch";
import { RandomThemeButton } from "@/components/random-theme-button";
import { NavbarSlogan } from "@/components/random-slogan";
import { NavSidebar } from "@/app/docs/lib/nav-sidebar";
import { useDarkerSurface } from "@/components/use-darker-surface";

/** The breakpoint where the header's links collapse into this menu (see site-header.css). */
const WIDE_QUERY = "(min-width: 993px)";

/** The popup fills the screen: these beat the dialog's centered, fixed-width defaults. */
export const FULL_SCREEN = {
  inset: 0,
  transform: "none",
  width: "100%",
  maxWidth: "none",
  maxHeight: "none",
  height: "100%",
  margin: 0,
  borderRadius: 0,
  outline: "none",
  overflowY: "auto",
  backgroundColor: "var(--lk-surface)",
} as const;

/**
 * Docs-only: the site header on narrow screens. A Menu button opens a full-screen sheet with the page links and the
 * search; the sheet keeps the header's actions so they stay in reach, and its first button closes it.
 */
export function SiteMobileMenu({
  pages,
  search,
  docsNav,
  homeLink,
  extraActions,
}: {
  pages: { label: string; href: string }[];
  search?: ReactNode;
  /** On docs pages, the sidebar's sections: the sidebar is hidden at this width, so they're listed here. */
  docsNav?: ComponentProps<typeof NavSidebar>["nav"];
  /** The home link's contents (logo, version badge and slogan), shown at the top of the sheet as a link to "/". */
  homeLink?: ReactNode;
  /** Extra buttons for the bar only (not the sheet), before the shared actions. */
  extraActions?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  // The docs card sits on the sheet (surface), and is the next surface tone darker than it in the current theme
  const cardColor = useDarkerSurface();

  // If the window grows past the breakpoint, the wide header takes over, so close the sheet
  useEffect(() => {
    const query = window.matchMedia(WIDE_QUERY);
    const closeWhenWide = () => {
      if (query.matches) setOpen(false);
    };
    query.addEventListener("change", closeWhenWide);
    return () => query.removeEventListener("change", closeWhenWide);
  }, []);

  // The dialog makes the page behind it inert, so the sheet carries its own copy of the actions
  const actions = (
    <div className="flex-h items-center gap-sm">
      <ColorModeSwitch />
      <RandomThemeButton />
      <IconButton
        iconName="github"
        variant="text"
        aria-label="LiftKit on GitHub"
        render={<a href="https://github.com/Chainlift/liftkit" target="_blank" rel="noopener noreferrer" />}
        nativeButton={false}
        fontClass="title2"
      />
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div
        className="px-xs py-sm display-grid items-center gap-md"
        style={{ gridTemplateColumns: "auto minmax(0, 1fr) auto" }}
      >
        <DialogTrigger render={<IconButton variant="fill" iconName="menu" aria-label="Menu" fontClass="title2" />} />
        <div className="site-header-slogan" style={{ minWidth: 0 }}>
          <NavbarSlogan />
        </div>
        <div className="flex-h items-center gap-sm">
          {extraActions}
          {actions}
        </div>
      </div>
      <DialogPortal>
        <DialogPopup style={FULL_SCREEN} className="flex-v">
          <DialogTitle className="sr-only">Menu</DialogTitle>
          <div className="px-xs py-sm flex-h items-center justify-between gap-md">
            <DialogClose render={<Button variant="text" startIcon="x" label="Menu" />} />
            {actions}
          </div>
          <div className="p-md">
            {homeLink && (
              <DialogClose
                nativeButton={false}
                render={
                  <NextLink
                    href="/"
                    aria-label="LiftKit home"
                    className="flex flex-col gap-xs color-onsurface items-start mb-lg border-none p-0 bg-transparent"
                  />
                }
              >
                {homeLink}
              </DialogClose>
            )}
            {search && (
              <div className="mb-lg" style={{ "--site-search-width": "100%" } as React.CSSProperties}>
                {search}
              </div>
            )}
            <nav>
              {pages.map(({ label, href }) => (
                <DialogClose
                  key={href}
                  nativeButton={false}
                  render={<NextLink href={href} className="color-onsurface mb-sm border-none p-0 bg-transparent" style={{ display: "block" }} />}
                >
                  {/* No padding across, so the label sits flush with the page's left edge and the chevron with its right */}
                  <GoldenBox scaleFactor="heading" noPadding="x">
                    <div className="flex-h items-center justify-between">
                      <span className="heading-bold">{label}</span>
                      <Icon name="chevron-right" fontClass="heading" />
                    </div>
                    <StateLayer />
                  </GoldenBox>
                </DialogClose>
              ))}
            </nav>
            {/* A long list of pages: one collapsible section per group, like the sidebar it replaces. The card is the next
                surface tone darker than the sheet (surface; see useDarkerSurface), sized from the largest text inside it, the section titles
                (heading), with the top optically corrected since those start the card */}
            {docsNav && (
              <>
                <Separator className="my-md" />
                <Card scaleFactor="heading" opticalCorrection="top" color={cardColor} className="border border-color-outlinevariant">
                  <p className="capline color-onsurfacelow">Docs content</p>
                  <NavSidebar inMenu nav={docsNav} onNavigate={() => setOpen(false)} />
                </Card>
              </>
            )}
          </div>
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}
