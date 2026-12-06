"use client";

import { useEffect, useState } from "react";
import { Button, Dialog, DialogClose, DialogPopup, DialogPortal, DialogTitle, DialogTrigger, IconButton } from "liftkit";
import { FULL_SCREEN } from "@/components/site-mobile-menu";
import { ThemePanel } from "@/app/docs/theme-panel/theme-panel";

/** The width where the sidebar panel takes over again (see customizer.css and site-header.css). */
const WIDE_QUERY = "(min-width: 993px)";

/**
 * Docs-only: the palette button in the header on narrow /customizer pages. The sidebar panel is hidden there, so this
 * opens the same panel in a full-screen dialog. The dialog hides the preview, so it closes if the window grows wide
 * enough for the sidebar. (The panel's pinned scale rule comes from PanelScaleStyle, which the page renders; it's a
 * server component, so it can't be imported here.)
 */
export function CustomizerPanelButton() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(WIDE_QUERY);
    const closeWhenWide = () => {
      if (query.matches) setOpen(false);
    };
    query.addEventListener("change", closeWhenWide);
    return () => query.removeEventListener("change", closeWhenWide);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <IconButton
            variant="text"
            iconName="palette"
            iconSizeModifier="halfstep"
            aria-label="Open the customizer panel"
            showTooltip
            tooltipContent="Customizer panel"
          />
        }
      />
      <DialogPortal>
        <DialogPopup style={{ ...FULL_SCREEN, overflowY: "hidden" }} className="flex-v">
          <DialogTitle className="sr-only">Customizer panel</DialogTitle>
          <div className="p-xs flex-h items-center">
            <DialogClose render={<Button variant="text" startIcon="x" label="Close" />} />
          </div>
          {/* The panel scrolls inside itself, so this box is what gives it a height */}
          <div className="flex-grow px-md pb-md" style={{ minHeight: 0 }}>
            <ThemePanel fullWidth />
          </div>
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}
