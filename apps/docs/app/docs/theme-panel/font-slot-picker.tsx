"use client";

import {
  Icon,
  Select,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectPopup,
  SelectPortal,
  SelectPositioner,
  SelectScrollDownArrow,
  SelectScrollUpArrow,
  SelectTrigger,
  SelectValue,
} from "liftkit";
import { FONT_SLOTS } from "./font-assignment-select";
import { FONT_CATALOG } from "./font-catalog";
import { buildFontsHref, slotValue } from "./theme-css";
import type { FontSlot } from "./types";

const PREVIEW_LINK_ID = "lk-font-previews";

/** The Select's value for "no family chosen", since an empty string isn't a safe item value. */
const NONE = "__none__";

/**
 * Loads every family in the catalog, once, the first time a font list opens, so each name can be shown in its own
 * typeface. It asks for the same weights as the theme's own font link, so the two share the same font files, and
 * the browser still only downloads the ranges the page uses (latin, for these names).
 */
function loadFontPreviews() {
  if (document.getElementById(PREVIEW_LINK_ID)) return;
  const href = buildFontsHref(FONT_CATALOG.map((entry) => entry.family));
  if (!href) return;
  const link = document.createElement("link");
  link.id = PREVIEW_LINK_ID;
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

/**
 * A Select over every Google Fonts family in the build-time catalog, each shown in its own typeface. Any slot can be
 * left empty (the first option, worded by `placeholder`).
 */
export function FontSlotPicker({
  slot,
  placeholder = "Inherit from page",
  value,
  onChange,
}: {
  slot: FontSlot;
  /** What the empty option says, e.g. "Inherit from Default". */
  placeholder?: string;
  value: string;
  onChange: (family: string) => void;
}) {
  const items = [
    { value: NONE, label: placeholder },
    ...FONT_CATALOG.map((entry) => ({
      value: entry.family,
      label: entry.family,
    })),
  ];
  // A family outside the catalog (an old save) still needs an item to show
  if (value && !FONT_CATALOG.some((entry) => entry.family === value))
    items.push({ value, label: value });

  return (
    <Select
      items={items}
      value={value || NONE}
      fontClass="subheading"
      onValueChange={(next) => onChange(next === NONE ? "" : (next as string))}
      onOpenChange={(open) => {
        if (open) loadFontPreviews();
      }}
    >
      <SelectTrigger
        className="w-full"
        aria-label={`Typeface for the ${FONT_SLOTS[slot - 1].label} slot`}
      >
        <SelectValue />
        <SelectIcon>
          <Icon name="chevron-down" />
        </SelectIcon>
      </SelectTrigger>
      <SelectPortal>
        <SelectPositioner sideOffset={8}>
          <SelectPopup>
            <SelectScrollUpArrow />
            <SelectList>
              {items.map((item) => {
                return (
                  <SelectItem key={item.value} value={item.value}>
                    <SelectItemIndicator>
                      <Icon name="check" />
                    </SelectItemIndicator>
                    {/* Set in its own typeface, so the list previews what each font looks like */}
                    <SelectItemText
                      style={
                        item.value === NONE
                          ? undefined
                          : { fontFamily: slotValue(item.value) }
                      }
                    >
                      {item.label}
                    </SelectItemText>
                  </SelectItem>
                );
              })}
            </SelectList>
            <SelectScrollDownArrow />
          </SelectPopup>
        </SelectPositioner>
      </SelectPortal>
    </Select>
  );
}
