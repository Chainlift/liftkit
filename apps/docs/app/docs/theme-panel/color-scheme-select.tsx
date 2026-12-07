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
import { useTheme } from "./theme-context";
import type { ColorScheme } from "./types";

const COLOR_SCHEMES: { value: ColorScheme; label: string }[] = [
  { value: "system", label: "Match system" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

/** The theme's Color scheme: follow the visitor's system, or lock to Light or Dark. */
export function ColorSchemeSelect() {
  const { state, dispatch } = useTheme();
  return (
    <Select
      items={COLOR_SCHEMES}
      value={state.colorScheme}
      fontClass="subheading"
      onValueChange={(scheme) =>
        dispatch({ type: "SET_COLOR_SCHEME", scheme: scheme as ColorScheme })
      }
    >
      <SelectTrigger className="w-full" aria-label="Color scheme">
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
              {COLOR_SCHEMES.map((scheme) => (
                <SelectItem key={scheme.value} value={scheme.value}>
                  <SelectItemIndicator>
                    <Icon name="check" />
                  </SelectItemIndicator>
                  <SelectItemText>{scheme.label}</SelectItemText>
                </SelectItem>
              ))}
            </SelectList>
            <SelectScrollDownArrow />
          </SelectPopup>
        </SelectPositioner>
      </SelectPortal>
    </Select>
  );
}
