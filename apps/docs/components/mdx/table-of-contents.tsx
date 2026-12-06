"use client";

import { useEffect, useRef, useState } from "react";
import { StateLayer } from "liftkit";
import { usePathname } from "next/navigation";

interface TocItem {
  id: string;
  text: string;
  level: number;
}

function getHeadings(): TocItem[] {
  const main = document.querySelector("main");
  if (!main) return [];
  return Array.from(main.querySelectorAll("h2, h3"))
    .map((el) => ({
      id: el.id,
      text: el.textContent?.replace(/^#/, "").trim() ?? "",
      level: el.tagName === "H2" ? 2 : 3,
    }))
    .filter((h) => h.id);
}

export function TableOfContents() {
  const [items, setItems] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const observerRef = useRef<IntersectionObserver | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    // The headings only exist in the DOM after the new page renders.
    /* eslint-disable react-hooks/set-state-in-effect */
    setItems(getHeadings());
    setActiveId("");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [pathname]);

  // useEffect(() => {
  //   setItems(getHeadings());
  // }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      setItems(getHeadings());
      setActiveId("");
    }, 0);
    return () => clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    if (items.length === 0) return;

    observerRef.current?.disconnect();

    const headingEls = items.map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[];

    // Track which headings are visible; pick the topmost one
    const visible = new Set<string>();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.add(entry.target.id);
          } else {
            visible.delete(entry.target.id);
          }
        }
        // Find topmost visible heading in document order
        const topmost = headingEls.find((el) => visible.has(el.id));
        if (topmost) setActiveId(topmost.id);
      },
      { rootMargin: "0px 0px -80% 0px" },
    );

    for (const el of headingEls) {
      observerRef.current.observe(el);
    }

    return () => observerRef.current?.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav data-slot="table-of-contents" aria-label="On this page">
      <p className="heading-bold py-xs">On this page</p>
      <ul style={{ listStyle: "none", padding: 0 }} className="m-0">
        {items.map((item) => (
          // Same row structure as the docs sidebar links (a padded, bordered div with the text in an inline span), so the two
          // lists match. The core stylesheet gives li a smaller line height, which would make these rows shorter.
          <li key={item.id} style={{ lineHeight: "var(--lk-body-line-height)" }}>
            <a
              href={`#${item.id}`}
              data-active={activeId === item.id || undefined}
              aria-current={activeId === item.id ? "location" : undefined}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <div
                className={`${item.level === 3 ? "pl-lg pr-sm" : "px-sm"} py-2xs relative color-onsurfacelow border-l border-color-outlinevariant overflow-hidden rounded-r-circle ${activeId === item.id ? " bg-surfacecontainerhigh border-color-onsurface" : ""}`}
              >
                <span className="subheading">{item.text}</span>
                <StateLayer />
              </div>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
