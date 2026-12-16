"use client";

import type { ComponentProps } from "react";
import { Button, IconButton } from "liftkit";
import { PRESETS } from "@/app/docs/theme-panel/presets";
import { useTheme } from "@/app/docs/theme-panel/theme-context";
import { swapTheme } from "@/app/docs/theme-panel/theme-transition";

/**
 * A function that applies a random preset, never the one already active. Applying it is an edit like any other, so the
 * result is saved and survives a reload. The swap eases in as a view transition (theme-transition.ts).
 */
function useRandomTheme() {
  const { state, dispatch } = useTheme();
  return () => {
    const others = PRESETS.filter(
      (preset) => preset.id !== state.activePresetId,
    );
    const pool = others.length > 0 ? others : PRESETS;
    const presetId = pool[Math.floor(Math.random() * pool.length)].id;
    swapTheme(() => dispatch({ type: "APPLY_PRESET", presetId }));
  };
}

/** Docs-only: the header's dice button, which applies a random preset. */
export function RandomThemeButton() {
  const randomTheme = useRandomTheme();
  return (
    <IconButton
      variant="text"
      showTooltip
      tooltipContent="Random theme"
      iconName="dices"
      aria-label="Random theme"
      fontClass="title2"
      onClick={randomTheme}
    />
  );
}

/** Docs-only: a labelled button that does what RandomThemeButton does. Other props go to the Button. */
export function RandomizeButton(props: ComponentProps<typeof Button>) {
  const randomTheme = useRandomTheme();
  return <Button label="Randomize" onClick={randomTheme} {...props} />;
}
