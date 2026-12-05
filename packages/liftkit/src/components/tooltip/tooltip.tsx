"use client";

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

/** The arrow's silhouette, with a band below its baseline (y = 8, the tooltip's edge) so it joins the tooltip. */
const ARROW_BODY =
  "M9.66437 2.60207L4.80758 6.97318C4.07308 7.63423 3.11989 8 2.13172 8H0V10H20V8H18.5349C17.5468 8 16.5936 7.63423 15.8591 6.97318L11.0023 2.60207C10.622 2.2598 10.0447 2.25979 9.66437 2.60207Z";

function ArrowSvg(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 2 20 6" fill="none" {...props}>
      <path className="ArrowFill" d={ARROW_BODY} />
    </svg>
  );
}

export { TooltipProvider, Tooltip, TooltipTrigger, TooltipArrow, TooltipContent };
