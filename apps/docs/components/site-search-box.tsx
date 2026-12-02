"use client";

import NextLink from "next/link";
import {
  Autocomplete,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  AutocompletePortal,
  AutocompletePositioner,
} from "liftkit";

export type SearchPage = { title: string; href: string; section: string };

// Chrome width is a fixed rem on purpose: length tokens grow with the scale factor, and the header shouldn't.
// A page can widen it by setting --site-search-width on a wrapper (the mobile menu sheet makes it full width)
const SEARCH_WIDTH = { width: "var(--site-search-width, 14rem)" };

/** Header search: type a page name, pick a result (click, or arrow keys and Enter) to open it. */
export function SiteSearchBox({ pages }: { pages: SearchPage[] }) {
  return (
    <div style={SEARCH_WIDTH}>
      <Autocomplete  items={pages} itemToStringValue={(page) => page.title}>
        <AutocompleteInput className="subheading" aria-label="Search documentation" placeholder="Search documentation" />
        <AutocompletePortal>
          <AutocompletePositioner sideOffset={4} align="end">
            <AutocompletePopup style={{ minWidth: "18rem" }}>
              <AutocompleteEmpty>No pages found.</AutocompleteEmpty>
              <AutocompleteList>
                {(page: SearchPage) => (
                  <AutocompleteItem key={page.href} value={page} render={<NextLink href={page.href} />}>
                    <span className="fill-container">{page.title}</span>
                    <span className="caption color-onsurfacevariant">{page.section}</span>
                  </AutocompleteItem>
                )}
              </AutocompleteList>
            </AutocompletePopup>
          </AutocompletePositioner>
        </AutocompletePortal>
      </Autocomplete>
    </div>
  );
}
