"use client";

import { useId } from "react";
import { cn } from "../../lib/cn";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import "./lk-tooltip.css";

function TooltipProvider({ ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider {...props} />;
}

function Tooltip({ ...props }: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger({ className, ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" className={cn(className)} {...props} />;
}

function TooltipArrow({ className, ...props }: TooltipPrimitive.Arrow.Props) {
  return <TooltipPrimitive.Arrow data-slot="tooltip-arrow" className={cn(className)} {...props} />;
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset">) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <TooltipPrimitive.Popup data-slot="tooltip-content" className={cn(className)} {...props}>
          <TooltipPrimitive.Arrow data-slot="tooltip-arrow" className="Arrow">
            <ArrowSvg />
          </TooltipPrimitive.Arrow>
          {children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

/** The arrow's silhouette, with a band below its baseline (y = 8, the popup's edge) that covers the popup's border. */
const ARROW_BODY =
  "M9.66437 2.60207L4.80758 6.97318C4.07308 7.63423 3.11989 8 2.13172 8H0V10H20V8H18.5349C17.5468 8 16.5936 7.63423 15.8591 6.97318L11.0023 2.60207C10.622 2.2598 10.0447 2.25979 9.66437 2.60207Z";
/** Its edge, as an open path along the silhouette's top. */
const ARROW_EDGE =
  "M0 8H2.13172C3.11989 8 4.07308 7.63423 4.80758 6.97318L9.66437 2.60207C10.0447 2.25979 10.622 2.2598 11.0023 2.60207L15.8591 6.97318C16.5936 7.63423 17.5468 8 18.5349 8H20";

function ArrowSvg(props: React.ComponentProps<"svg">) {
  // The arrow is a fill (BODY) plus its outline (EDGE). The outline is a real stroke that doesn't scale
  // (see lk-*.css), so it stays the popup border's width at any arrow size. In light mode the popup's border is
  // outside its edge, so the stroke is drawn under the fill and only its outer half shows. In dark mode the
  // border is inside, so the stroke is drawn over the fill and clipped to it, so only its inner half shows.
  const clipId = useId();
  return (
    <svg viewBox="0 2 20 6" fill="none" {...props}>
      <clipPath id={clipId}>
        <path d={ARROW_BODY} />
      </clipPath>
      <path className="ArrowOuterStroke" d={ARROW_EDGE} />
      <path className="ArrowFill" d={ARROW_BODY} />
      <path className="ArrowInnerStroke" d={ARROW_EDGE} clipPath={`url(#${clipId})`} />
    </svg>
  );
}

export { TooltipProvider, Tooltip, TooltipTrigger, TooltipArrow, TooltipContent };
