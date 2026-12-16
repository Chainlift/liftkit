"use client";

import { Button, IconButton } from "liftkit";
import { PRESETS } from "@/app/docs/theme-panel/presets";
import { useTheme } from "@/app/docs/theme-panel/theme-context";
import { swapTheme } from "@/app/docs/theme-panel/theme-transition";

/**
 * Docs-only: applies a random preset, never the one already active. Clicking is an edit like any other, so the result
 * is saved and survives a reload. The swap eases in as a view transition (theme-transition.ts).
 */
export function RandomThemeButton() {
  const { state, dispatch } = useTheme();
  return (
    <IconButton
      variant="text"
      showTooltip
      tooltipContent="Random theme"
      iconName="dices"
      aria-label="Random theme"
      iconSizeModifier="halfstep"
      onClick={() => {
        const others = PRESETS.filter(
          (preset) => preset.id !== state.activePresetId,
        );
        const pool = others.length > 0 ? others : PRESETS;
        const presetId = pool[Math.floor(Math.random() * pool.length)].id;
        swapTheme(() => dispatch({ type: "APPLY_PRESET", presetId }));
      }}
    />
  );
}
