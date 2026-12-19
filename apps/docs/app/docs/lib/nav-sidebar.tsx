"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  GoldenBox,
} from "liftkit";
import { StateLayer } from "liftkit";
import type { getDocsNav } from "@/lib/docs-nav";
import "./nav-sidebar.css";

type NavSections = ReturnType<typeof getDocsNav>;

/**
 * `inMenu` is for the mobile menu sheet, which supplies its own padding: no GoldenBox around the list, a margin above it
 * to clear what's over it, and the links are body size, indented like the desktop sidebar's on the left and roomy on the
 * right, where a thumb lands. `onNavigate` runs when a link is clicked (the menu uses it to close itself).
 */
export function NavSidebar({
  nav,
  onNavigate,
  inMenu = false,
}: {
  nav: NavSections;
  onNavigate?: () => void;
  inMenu?: boolean;
}) {
  const pathname = usePathname();

  const list = (
    <nav className={inMenu ? "docs-nav-sidebar mt-md" : "docs-nav-sidebar pb-2xl"}>
      {/* One accordion item per section; several can be open at once, and every section starts open */}
      <Accordion multiple defaultValue={nav.map((section) => section.title)}>
        {nav.map((section) => (
          <AccordionItem
            key={section.title}
            value={section.title}
            className="border-none"
          >
            <AccordionTrigger className="p-0" icon="chevron-right">
              {/* The trigger's own button padding is cleared (p-0). The wrapper's padding matches the links below. */}
              <div className="px-sm py-xs">
                <span className="heading-bold">{section.title}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="mb-xs pl-md ">
                {section.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={pathname === item.href ? "page" : undefined}
                  >
                    <div
                      className={`${inMenu ? "pl-sm pr-md py-xs" : "px-sm py-2xs"} relative color-onsurfacelow border-l border-color-outlinevariant overflow-hidden rounded-r-circle ${pathname === item.href ? " bg-surfacecontainerhigh border-color-onsurface" : ""}`}
                    >
                      <span className={inMenu ? "body" : "subheading"}>
                        {item.title}
                      </span>
                      <StateLayer />
                    </div>
                  </Link>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </nav>
  );

  return inMenu ? list : <GoldenBox>{list}</GoldenBox>;
}
