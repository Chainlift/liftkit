"use client";

import {
  Field,
  FieldLabel,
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
  SelectTrigger,
  SelectValue,
} from "liftkit";
import type { FontClassGroup, FontSlot } from "./types";

/**
 * The twelve font-class groups in display order. Must stay in sync with the
 * FontClassGroup type — the type annotation catches typos at compile time.
 */
export const FONT_GROUPS: { key: FontClassGroup; label: string }[] = [
  { key: "display1", label: "display1" },
  { key: "display2", label: "display2" },
  { key: "title1", label: "title1" },
  { key: "title2", label: "title2" },
  { key: "title3", label: "title3" },
  { key: "heading", label: "heading" },
  { key: "body", label: "body" },
  { key: "callout", label: "callout" },
  { key: "subheading", label: "subheading" },
  { key: "label", label: "label" },
  { key: "caption", label: "caption" },
  { key: "capline", label: "capline" },
];

/** The three font-family slots (--lk-font-family-1, -2 and -3), by the name shown for each. */
export const FONT_SLOTS: { value: FontSlot; label: string }[] = [
  { value: 1, label: "Default" },
  { value: 2, label: "Complementary" },
  { value: 3, label: "Monospace" },
];

/** A Select that picks which of the three typefaces a font class uses. */
export function FontAssignmentSelect({
  label,
  slot,
  onChange,
}: {
  /** The font class it belongs to, for the accessible name. */
  label: string;
  slot: FontSlot;
  onChange: (slot: FontSlot) => void;
}) {
  return (
    <Select
      items={FONT_SLOTS}
      value={slot}
      fontClass="subheading"
      onValueChange={(next) => onChange(Number(next) as FontSlot)}
    >
      <SelectTrigger className="w-full" aria-label={`Typeface for ${label}`}>
        <SelectValue />
        <SelectIcon>
          <Icon name="chevron-down" />
        </SelectIcon>
      </SelectTrigger>
      <SelectPortal>
        <SelectPositioner sideOffset={8}>
          <SelectPopup>
            <SelectList>
              {FONT_SLOTS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <SelectItemIndicator>
                    <Icon name="check" />
                  </SelectItemIndicator>
                  <SelectItemText>{option.label}</SelectItemText>
                </SelectItem>
              ))}
            </SelectList>
          </SelectPopup>
        </SelectPositioner>
      </SelectPortal>
    </Select>
  );
}

/**
 * A multiple Select of the font classes that use the Complementary typeface. Every class uses the Default typeface unless it's picked
 * here, so picking maps a class to Complementary and unpicking sends it back to Default. A class that has been
 * given Monospace (on its own screen) is disabled, so a class never has two families.
 */
export function FontClassMapSelect({
  assignments,
  disabled,
  onChange,
}: {
  assignments: Record<FontClassGroup, FontSlot>;
  /** Off until the Complementary typeface has been set to something. */
  disabled?: boolean;
  /** Called with the classes to map to Complementary and the ones to send back to Default. */
  onChange: (change: { add: FontClassGroup[]; remove: FontClassGroup[] }) => void;
}) {
  const value = FONT_GROUPS.filter(({ key }) => assignments[key] === 2).map(({ key }) => key);
  return (
    <Field>
      <FieldLabel nativeLabel={false} render={<div className="label mb-2xs" />}>
        Map to font classes
      </FieldLabel>
      <Select
        multiple
        disabled={disabled}
        items={FONT_GROUPS.map(({ key, label }) => ({ value: key, label }))}
        value={value}
        fontClass="subheading"
        onValueChange={(next) => {
          const picked = next as FontClassGroup[];
          onChange({
            add: picked.filter((key) => !value.includes(key)),
            remove: value.filter((key) => !picked.includes(key)),
          });
        }}
      >
        <SelectTrigger className="w-full" aria-label="Font classes that use the Complementary typeface">
          <SelectValue>
            {(selected: FontClassGroup[]) => (selected.length > 0 ? selected.join(", ") : "None")}
          </SelectValue>
          <SelectIcon>
            <Icon name="chevron-down" />
          </SelectIcon>
        </SelectTrigger>
        <SelectPortal>
          <SelectPositioner sideOffset={8}>
            <SelectPopup>
              <SelectList>
                {FONT_GROUPS.map(({ key, label }) => (
                  <SelectItem key={key} value={key} disabled={assignments[key] === 3}>
                    <SelectItemIndicator>
                      <Icon name="check" />
                    </SelectItemIndicator>
                    <SelectItemText>{label}</SelectItemText>
                  </SelectItem>
                ))}
              </SelectList>
            </SelectPopup>
          </SelectPositioner>
        </SelectPortal>
      </Select>
    </Field>
  );
}
