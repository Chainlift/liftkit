"use client";

import { useState } from "react";
import {
  Card,
  Icon,
  Input,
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
import { ControlListItem } from "@/components/control-list-item";
import { ResetFieldButton } from "@/components/reset-field-button";
import {
  DEFAULT_MAX_FONT_SIZE_PX,
  DEFAULT_MIN_FONT_SIZE_PX,
} from "./defaults";
import { useTheme } from "./theme-context";
import type { BaseFontSize } from "./types";

const BASE_FONT_SIZES: { value: BaseFontSize; label: string }[] = [
  { value: "1rem", label: "1rem" },
  { value: "1vw", label: "1vw" },
];

/** The same width as the panel's other number fields and selects. */
const FIELD_WIDTH = { width: "var(--lk-base-3xl)" };

/** The smallest and largest px sizes the min and max fields accept. */
const MIN_ALLOWED_PX = 8;
const MAX_ALLOWED_PX = 64;

/** A whole-number px field. An entry that's out of range, or would put the min above the max, is ignored. */
function PxInput({
  label,
  value,
  lowest,
  highest,
  onChange,
}: {
  label: string;
  value: number;
  /** The smallest entry accepted. */
  lowest: number;
  /** The largest entry accepted. */
  highest: number;
  onChange: (value: number) => void;
}) {
  // What's being typed, so a partial entry survives until it parses
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <Input
      fontClass="label"
      inputMode="numeric"
      aria-label={label}
      style={FIELD_WIDTH}
      value={draft ?? value}
      onChange={(event) => {
        const text = event.target.value;
        setDraft(text);
        const next = Number(text);
        if (text.trim() === "" || !Number.isInteger(next)) return;
        if (next < lowest || next > highest) return;
        onChange(next);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}

/**
 * The Scaling screen's base font size: the root font size, either 1rem or a fluid 1vw held between a min and a max.
 * The min and max fields only show while 1vw is chosen.
 */
export function BaseFontSizeSection() {
  const { state, dispatch } = useTheme();
  const fluid = state.baseFontSize === "1vw";
  const border = { className: "border-b border-color-outlinevariant" };

  return (
    <div>
      <h3 className="body-bold mb-md">Font size</h3>
      <Card
        noPadding="all"
        scaleFactor="label"
        className="bg-surfacecontainerlow border border-color-outlinevariant"
      >
        <ControlListItem
          goldenBoxProps={fluid ? border : undefined}
          title="Base font size"
          description="1rem follows the browser's setting. 1vw follows the width of the window."
          titleMeta={
            <ResetFieldButton
              label="Base font size"
              disabled={state.baseFontSize === "1rem"}
              onReset={() =>
                dispatch({ type: "SET_BASE_FONT_SIZE", value: "1rem" })
              }
            />
          }
          trailingMeta={
            <Select
              items={BASE_FONT_SIZES}
              value={state.baseFontSize}
              fontClass="label"
              onValueChange={(next) =>
                dispatch({
                  type: "SET_BASE_FONT_SIZE",
                  value: next as BaseFontSize,
                })
              }
            >
              <SelectTrigger aria-label="Base font size" style={FIELD_WIDTH}>
                <SelectValue />
                <SelectIcon>
                  <Icon name="chevron-down" />
                </SelectIcon>
              </SelectTrigger>
              <SelectPortal>
                <SelectPositioner sideOffset={8}>
                  <SelectPopup>
                    <SelectList>
                      {BASE_FONT_SIZES.map((option) => (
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
          }
        />
        {fluid && (
          <>
            <ControlListItem
              goldenBoxProps={border}
              title="Min font size (px)"
              titleMeta={
                <ResetFieldButton
                  label="Min font size"
                  disabled={state.minFontSizePx === DEFAULT_MIN_FONT_SIZE_PX}
                  onReset={() =>
                    dispatch({
                      type: "SET_MIN_FONT_SIZE",
                      value: DEFAULT_MIN_FONT_SIZE_PX,
                    })
                  }
                />
              }
              trailingMeta={
                <PxInput
                  label="Min font size (px)"
                  value={state.minFontSizePx}
                  lowest={MIN_ALLOWED_PX}
                  highest={state.maxFontSizePx}
                  onChange={(value) =>
                    dispatch({ type: "SET_MIN_FONT_SIZE", value })
                  }
                />
              }
            />
            <ControlListItem
              title="Max font size (px)"
              titleMeta={
                <ResetFieldButton
                  label="Max font size"
                  disabled={state.maxFontSizePx === DEFAULT_MAX_FONT_SIZE_PX}
                  onReset={() =>
                    dispatch({
                      type: "SET_MAX_FONT_SIZE",
                      value: DEFAULT_MAX_FONT_SIZE_PX,
                    })
                  }
                />
              }
              trailingMeta={
                <PxInput
                  label="Max font size (px)"
                  value={state.maxFontSizePx}
                  lowest={state.minFontSizePx}
                  highest={MAX_ALLOWED_PX}
                  onChange={(value) =>
                    dispatch({ type: "SET_MAX_FONT_SIZE", value })
                  }
                />
              }
            />
          </>
        )}
      </Card>
    </div>
  );
}
