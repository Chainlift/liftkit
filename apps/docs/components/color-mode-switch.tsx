"use client";

import { Icon, Switch, SwitchThumb } from "liftkit";
import { useTheme } from "@/app/docs/theme-panel/theme-context";
import { useScheme } from "@/app/docs/theme-panel/use-scheme";

/**
 * Docs-only: a light/dark switch. Off is light (sun on the thumb), on is dark (moon). While the color mode is still
 * System it shows the resolved scheme; flipping it forces light or dark. It is disabled, and shows the locked mode,
 * while the Color scheme setting is Light or Dark.
 */
export function ColorModeSwitch() {
  const { state, dispatch } = useTheme();
  const scheme = useScheme();
  return (
    <Switch
      // No font class set it before, which sizes it like body text; heading is one step up
      className="heading"
      aria-label="Dark mode"
      checked={scheme === "dark"}
      // While Color scheme is locked to light or dark there is nothing to switch; the switch rests on the locked mode
      disabled={state.colorScheme !== "system"}
      onCheckedChange={(dark) =>
        dispatch({ type: "SET_COLOR_MODE", mode: dark ? "dark" : "light" })
      }
    >
      <SwitchThumb className="flex items-center justify-center">
        <Icon name={scheme === "dark" ? "moon" : "sun"} fontClass="caption" />
      </SwitchThumb>
    </Switch>
  );
}
