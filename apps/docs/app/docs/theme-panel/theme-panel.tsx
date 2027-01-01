"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./theme-panel.css";
import { navigatePanel } from "./panel-transition";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Card,
  ColorInput,
  GoldenBox,
  Icon,
  IconButton,
  Menu,
  MenuItem,
  MenuPopup,
  MenuPortal,
  MenuPositioner,
  MenuTrigger,
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  Radio,
  RadioGroup,
  RadioIndicator,
  ScrollAreaViewport,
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
import { BaseFontSizeSection } from "./base-font-size-section";
import { RangeField } from "@/components/range-field";
import { ResetFieldButton } from "@/components/reset-field-button";
import { DEFAULT_FONT_ASSIGNMENTS, DEFAULT_SCALE_FACTOR, DEFAULT_FONT_FAMILIES, DEFAULT_THEME_STATE } from "./defaults";
import { PanelHeader } from "./panel-header";
import { TokenToneList } from "./token-tone-list";
import { FONT_GROUPS, FONT_SLOTS, FontClassMapSelect } from "./font-assignment-select";
import { FontClassTokenList } from "./font-class-token-list";
import { FontSlotPicker } from "./font-slot-picker";
import { PresetSelect } from "./preset-select";
import { SchemeVariantSelect } from "./scheme-variant-select";
import { ColorSchemeSelect } from "./color-scheme-select";
import { useTheme } from "./theme-context";
import type { CssFramework, LayoutMode, ResetSection, ThemeSeedColors } from "./types";
import { copyThemeCSS, downloadThemeCSS } from "./theme-export";
import { parseThemeCSS } from "./theme-import";

// Structural widths are fixed (rem), not length tokens: length tokens grow with the Scale Factor's powers, so the
// panel would collapse or balloon while you drag the very sliders it contains. Fonts, spacing, and corners still
// follow the theme.
const PANEL_WIDTH = { width: "clamp(320px, 27.2vw, 400px)" };

/** The subscreens reachable from the panel's main screen. */
const SCREENS = [
  {
    id: "color",
    title: "Color",
    description: "Create a color system from a source color",
  },
  {
    id: "typography",
    title: "Typography",
    description: "Choose typefaces and map to utility classes",
  },
  {
    id: "scaling",
    title: "Scaling",
    description: "Set the global scale factor for spacing and sizing.",
  },
] as const;

type Screen = (typeof SCREENS)[number];

/** The CSS framework choices. */
const CSS_FRAMEWORKS = [
  { value: "vanilla", label: "None (Vanilla CSS)" },
  { value: "tailwind", label: "Tailwind" },
];

/** The Layout mode choices, in display order. */
const LAYOUT_MODES: {
  value: LayoutMode;
  label: string;
  description: string;
}[] = [
  {
    value: "standard",
    label: "Standard",
    description: "Based on multiples of 4px or 0.25rem. Most similar to Tailwind.",
  },
  {
    value: "dynamic",
    label: "Dynamic",
    description: "Relative tokens for sizing and spacing, derived from powers / n-roots of a single scale factor.",
  },
];

/** The key color groups, in display order. */
const SEED_ROLES: {
  key: keyof ThemeSeedColors;
  label: string;
  description: string;
}[] = [
  {
    key: "primary",
    label: "Primary",
    description: "Main brand color. Used the most.",
  },
  {
    key: "secondary",
    label: "Secondary",
    description: "Used when primary is too much, but you still need color",
  },
  {
    key: "tertiary",
    label: "Tertiary",
    description: "Accents, decorative, complements primary",
  },
  { key: "neutral", label: "Neutral", description: "Backgrounds and text" },
  {
    key: "neutralVariant",
    label: "Neutral Variant",
    description: "Outlines and alt surfaces",
  },
  {
    key: "error",
    label: "Error",
    description: "Destructive, stop, bad, blocking issue",
  },
  { key: "success", label: "Success", description: "Confirm, active, good" },
  {
    key: "warning",
    label: "Warning",
    description: "Pending, caution, non-blocking issue",
  },
  { key: "info", label: "Info", description: "Tips, callouts, announcements" },
];

type SeedRole = (typeof SEED_ROLES)[number];
type FontGroup = (typeof FONT_GROUPS)[number];

/** What each typeface slot is for. */
const FONT_SLOT_DESCRIPTIONS: Record<number, string> = {
  1: "Used by every font class unless manually mapped to complementary font.",
  2: "An optional secondary typeface you can map to certain font classes.",
  3: 'Typeface used in "-mono" font class variants.',
};

/**
 * Customize's control panel. On wide screens it's a fixed-width sidebar on the /customize page; below the header
 * breakpoint it's shown in a full-screen dialog (customize-panel-button.tsx), where `fullWidth` lets it fill the dialog.
 */
export function ThemePanel({ fullWidth = false }: { fullWidth?: boolean }) {
  const { state, dispatch } = useTheme();
  // The open subscreen, or null for the main screen
  const [screen, setScreen] = useState<Screen | null>(null);
  // The key color group open inside the Color subscreen, or null for the Color subscreen itself
  const [seedRole, setSeedRole] = useState<SeedRole | null>(null);
  // The font class open inside the Typography subscreen, or null for the Typography subscreen itself
  const [fontClass, setFontClass] = useState<FontGroup | null>(null);
  // The font class the visitor left to open Scaling from its Font Size note, so a link there can take them back
  const [returnTo, setReturnTo] = useState<FontGroup | null>(null);
  // The scrolling viewport, sent back to the top whenever a different subscreen opens
  const viewportRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    viewportRef.current?.scrollTo({ top: 0 });
  }, [screen?.id, seedRole?.key, fontClass?.key]);
  // The CSS framework is saved with the theme: Tailwind changes the output (see buildScaleRules) and forces Standard.
  const cssFramework = state.cssFramework;
  const setCssFramework = (value: CssFramework) => dispatch({ type: "SET_CSS_FRAMEWORK", value });
  // Tailwind only works with the Standard layout mode, so Dynamic is unavailable and Standard is forced. This is an effect,
  // not a check on the framework's own change, so a reset or a loaded theme that sets Dynamic is corrected too.
  const tailwind = cssFramework === "tailwind";
  useEffect(() => {
    if (tailwind && state.layoutMode !== "standard") dispatch({ type: "SET_LAYOUT_MODE", value: "standard" });
  }, [tailwind, state.layoutMode, dispatch]);
  const [confirmingReset, setConfirmingReset] = useState(false);
  // The export menu's Copy to clipboard item flips the button to a check for a moment
  const [copied, setCopied] = useState(false);
  // Set when the file chosen in "Load theme CSS" isn't a theme exported from Customize
  const [loadFailed, setLoadFailed] = useState(false);
  const loadInputRef = useRef<HTMLInputElement>(null);
  // What the Reset button at the bottom of a subscreen resets: the innermost screen that's open
  /** One typeface item: its name, what it's for, a reset button and the font picker. */
  const typefaceItem = ({ value: slot, label }: (typeof FONT_SLOTS)[number]) => (
    <ControlListItem
      key={slot}
      goldenBoxProps={{
        className: slot < 2 ? "border-b border-color-outlinevariant" : undefined,
      }}
      title={label}
      description={FONT_SLOT_DESCRIPTIONS[slot]}
      titleMeta={
        <ResetFieldButton
          label={`${label} typeface`}
          disabled={state.fontFamilies[slot - 1] === DEFAULT_FONT_FAMILIES[slot - 1]}
          onReset={() =>
            dispatch({
              type: "SET_FONT_FAMILY_SLOT",
              slot,
              family: DEFAULT_FONT_FAMILIES[slot - 1],
            })
          }
        />
      }
    >
      <div className="flex-v gap-md">
        <FontSlotPicker
          slot={slot}
          placeholder={
            slot === 1 ? "Inherit from page" : slot === 2 ? "Inherit from Default" : "Falls back to monospace"
          }
          value={state.fontFamilies[slot - 1]}
          onChange={(family) =>
            dispatch({
              type: "SET_FONT_FAMILY_SLOT",
              slot,
              family,
            })
          }
        />
        {slot === 2 && (
          <FontClassMapSelect
            assignments={state.fontAssignments}
            // Mapping only matters once Complementary is set to something (even the same family as Default)
            disabled={!state.fontFamilies[1]}
            onChange={({ add, remove }) => {
              for (const group of add) dispatch({ type: "SET_FONT_ASSIGNMENT", group, slot: 2 });
              for (const group of remove) dispatch({ type: "SET_FONT_ASSIGNMENT", group, slot: 1 });
            }}
          />
        )}
      </div>
    </ControlListItem>
  );

  const resetTarget: { label: string; section: ResetSection } | null = fontClass
    ? {
        label: fontClass.label,
        section: { scope: "fontClass", group: fontClass.key },
      }
    : seedRole
      ? {
          label: seedRole.label,
          section: { scope: "keyColor", role: seedRole.key },
        }
      : screen?.id === "color"
        ? { label: screen.title, section: { scope: "color" } }
        : screen?.id === "typography"
          ? { label: screen.title, section: { scope: "typography" } }
          : screen?.id === "scaling"
            ? { label: screen.title, section: { scope: "scaling" } }
            : null;

  return (
    <aside
      // lk-panel-pinned (see PanelScaleStyle) keeps the scale factor from resizing the panel as you drag its slider
      className="lk-panel-pinned flex-v flex-none h-full overflow-hidden bg-surfacecontainerlowest border border-color-outlinevariant rounded-sm "
      style={fullWidth ? { width: "100%" } : PANEL_WIDTH}
    >
      <PanelHeader
        title={fontClass ? fontClass.label : seedRole ? seedRole.label : screen ? screen.title : "Customize"}
        subtitleClass="caption"
        subtitle={
          screen?.id === "scaling" &&
          returnTo && (
            <button
              type="button"
              className="theme-panel-text-link"
              onClick={() =>
                navigatePanel(() => {
                  setScreen(SCREENS.find((item) => item.id === "typography") ?? null);
                  setFontClass(returnTo);
                  setReturnTo(null);
                }, "back")
              }
            >
              Back to {returnTo.label}
            </button>
          )
        }
        leading={
          screen && (
            <IconButton
              iconName="arrow-left"
              variant="text"
              fontClass="heading"
              aria-label="Back"
              title="Back"
              onClick={() => {
                navigatePanel(() => {
                  if (fontClass) setFontClass(null);
                  else if (seedRole) setSeedRole(null);
                  else {
                    setScreen(null);
                    setReturnTo(null);
                  }
                }, "back");
              }}
            />
          )
        }
      >
        {!screen && (
          <IconButton
            iconName="rotate-ccw"
            variant="text"
            fontClass="heading"
            aria-label="Reset theme"
            onClick={() => setConfirmingReset(true)}
             showTooltip tooltipContent="Reset theme"
          />
        )}
        <IconButton
          iconName="upload"
          fontClass="heading"
          aria-label="Load theme CSS"
          showTooltip
          variant="text"
          tooltipContent="Load theme CSS"
          onClick={() => loadInputRef.current?.click()}
        />
        {/* Hidden: the button above opens it. Cleared after each pick so the same file can be loaded again. */}
        <input
          ref={loadInputRef}
          type="file"
          accept=".css,text/css"
          hidden
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            const loaded = parseThemeCSS(await file.text());
            if (!loaded) {
              setLoadFailed(true);
              return;
            }
            // LOAD takes a whole state: the file's inputs over the defaults, so the panel doesn't keep stale values
            dispatch({
              type: "LOAD",
              state: { ...DEFAULT_THEME_STATE, ...loaded },
            });
            setScreen(null);
            setSeedRole(null);
            setFontClass(null);
            setReturnTo(null);
          }}
        />
        <Menu>
          <MenuTrigger
            render={
              <Button
                label={copied ? "Copied" : "Export"}
                endIcon={copied ? "check" : "chevron-down"}
                fontClass="callout"
                color="primarycontainer"
                aria-label="Export theme CSS"
              />
            }
          />
          <MenuPortal>
            <MenuPositioner sideOffset={8} align="end">
              <MenuPopup>
                <MenuItem  onClick={() => downloadThemeCSS(state)}><Icon name="download"/>Download as CSS file</MenuItem>
                <MenuItem
                  onClick={async () => {
                    if (!(await copyThemeCSS(state))) return;
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                >
                  <Icon name='copy'/>Copy to clipboard
                </MenuItem>
              </MenuPopup>
            </MenuPositioner>
          </MenuPortal>
        </Menu>
      </PanelHeader>

      <ScrollArea className="lk-panel-screen w-full max-w-full fill-container overflow-hidden">
        <ScrollAreaViewport ref={viewportRef}>
          {/* minWidth 0 so a long, unwrapped value can't widen the panel: the content defaults to min-width: fit-content */}
          <ScrollAreaContent className="p-0" style={{ gap: 0, minWidth: 0 }}>
            {/* The main screen's cards and the subscreens share the same padding */}
            <GoldenBox scaleFactor="heading" opticalCorrection="y" noPadding="none">
              {!screen && (
                <div className="flex-v gap-md">
                  <ControlListItem
                        goldenBoxProps={{ noPadding: "all" }}
                        title="CSS framework"
                        titleMeta={
                          <ResetFieldButton
                            label="CSS framework"
                            disabled={cssFramework === "vanilla"}
                            onReset={() => setCssFramework("vanilla")}
                          />
                        }
                      >
                        <Select
                          items={CSS_FRAMEWORKS}
                          value={cssFramework}
                          fontClass="subheading"
                          onValueChange={(next) => setCssFramework(next as CssFramework)}
                        >
                          <SelectTrigger aria-label="CSS framework" className="w-full">
                            <SelectValue />
                            <SelectIcon>
                              <Icon name="chevron-down" />
                            </SelectIcon>
                          </SelectTrigger>
                          <SelectPortal>
                            <SelectPositioner sideOffset={8}>
                              <SelectPopup>
                                <SelectList>
                                  {CSS_FRAMEWORKS.map((option) => (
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
                      </ControlListItem>
                  <ControlListItem goldenBoxProps={{noPadding: 'all'}}
                    title="Theme preset"
                    description="Colors, typography and scaling in one."
                    titleMeta={
                      <ResetFieldButton
                        label="preset"
                        disabled={state.activePresetId === null}
                        // Clears the preset binding and leaves everything else as it is, like choosing Custom
                        onReset={() =>
                          dispatch({
                            type: "LOAD",
                            state: { ...state, activePresetId: null },
                          })
                        }
                      />
                    }
                  >
                    <PresetSelect />
                  </ControlListItem>
                  {SCREENS.map((item) => (
                    <Card
                      key={item.id}
                      noPadding="all"
                      scaleFactor="label"
                      className="bg-surfacecontainerlow border border-color-outlinevariant"
     
                    >
                      <ControlListItem
                        isLink
                        onSelect={() =>
                          navigatePanel(() => {
                            setScreen(item);
                            setReturnTo(null);
                          }, "forward")
                        }
                        title={item.title}
                        description={item.description}
                        trailingMeta={<Icon name="chevron-right" />}
                        goldenBoxProps={{opticalCorrection: 'y'}}
                      />
                    </Card>
                  ))}
                </div>
              )}
              {screen?.id === "color" && !seedRole && (
                <div className="flex-v gap-lg">
                  <div>
                    <div>
                      <h3 className="body-bold mb-xs">Generate a palette</h3>
                      <p className="subheading color-onsurfacelowest mb-md">
                        Pick a source color and a scheme variant. LiftKit derives your key colors from them.
                      </p>
                    </div>
                    <Card
                      noPadding="all"
                      scaleFactor="label"
                      className="bg-surfacecontainerlow border border-color-outlinevariant"
                    >
                      <ControlListItem
                        goldenBoxProps={{
                          className: "border-b border-color-outlinevariant",
                        }}
                        title="Master color"
                        description="Used to generate key colors"
                        titleMeta={
                          <ResetFieldButton
                            label="master color"
                            disabled={state.masterSeed.toLowerCase() === DEFAULT_THEME_STATE.masterSeed.toLowerCase()}
                            onReset={() =>
                              dispatch({
                                type: "SET_MASTER_SEED",
                                hex: DEFAULT_THEME_STATE.masterSeed,
                              })
                            }
                          />
                        }
                        trailingMeta={
                          <div className="flex-h items-center gap-sm">
                            <ColorInput
                              className="theme-panel-color-input label"
                              value={state.masterSeed}
                              onValueChange={(hex) => dispatch({ type: "SET_MASTER_SEED", hex })}
                              aria-label="Master color"
                            />
                          </div>
                        }
                      />
                      <ControlListItem
                        goldenBoxProps={{
                          className: "border-b border-color-outlinevariant",
                        }}
                        title="Scheme variant"
                        description="How the key colors are derived from the master color."
                        titleMeta={
                          <ResetFieldButton
                            label="scheme variant"
                            disabled={state.schemeVariant === DEFAULT_THEME_STATE.schemeVariant}
                            onReset={() =>
                              dispatch({
                                type: "SET_SCHEME_VARIANT",
                                variant: DEFAULT_THEME_STATE.schemeVariant,
                              })
                            }
                          />
                        }
                      >
                        <SchemeVariantSelect />
                      </ControlListItem>
                      <ControlListItem
                        title="Color scheme"
                        titleMeta={
                          <ResetFieldButton
                            label="color scheme"
                            disabled={state.colorScheme === DEFAULT_THEME_STATE.colorScheme}
                            onReset={() =>
                              dispatch({
                                type: "SET_COLOR_SCHEME",
                                scheme: DEFAULT_THEME_STATE.colorScheme,
                              })
                            }
                          />
                        }
                      >
                        <ColorSchemeSelect />
                      </ControlListItem>
                    </Card>
                  </div>
                  <div>
                    <div>
                      <h3 className="body-bold mb-xs">Tweak key colors</h3>
                      <p className="subheading color-onsurfacelowest mb-md">Select to map tones per token.</p>
                    </div>
                    <Card
                      noPadding="all"
                      scaleFactor="label"
                      className="bg-surfacecontainerlow border border-color-outlinevariant"
                    >
                      {SEED_ROLES.map((role, index) => (
                        <ControlListItem
                          key={role.key}
                          isLink
                          onSelect={() => navigatePanel(() => setSeedRole(role), "forward")}
                          goldenBoxProps={{
                            className:
                              index < SEED_ROLES.length - 1 ? "border-b border-color-outlinevariant" : undefined,
                          }}
                          title={role.label}
                          description={role.description}
                          titleMeta={
                            <ResetFieldButton
                              label={`${role.label} color`}
                              disabled={
                                state.seedColors[role.key].toLowerCase() ===
                                DEFAULT_THEME_STATE.seedColors[role.key].toLowerCase()
                              }
                              onReset={() =>
                                dispatch({
                                  type: "SET_SEED",
                                  role: role.key,
                                  hex: DEFAULT_THEME_STATE.seedColors[role.key],
                                })
                              }
                            />
                          }
                          trailingMeta={
                            <div className="flex-h items-center gap-sm">
                              <ColorInput
                                className="theme-panel-color-input label"
                                // Above the item's stretched button and state layer, so it stays clickable
                                style={{ position: "relative", zIndex: 2 }}
                                value={state.seedColors[role.key]}
                                onValueChange={(hex) =>
                                  dispatch({
                                    type: "SET_SEED",
                                    role: role.key,
                                    hex,
                                  })
                                }
                                aria-label={role.label}
                              />
                              <Icon name="chevron-right" />
                            </div>
                          }
                        />
                      ))}
                    </Card>
                  </div>
                </div>
              )}
              {screen?.id === "typography" && !fontClass && (
                <div className="flex-v gap-lg">
                  <div>
                    <div>
                      <h3 className="body-bold mb-xs">Typefaces</h3>
                      <p className="subheading color-onsurfacelowest mb-md">Try out different Google fonts.</p>
                    </div>
                    <Card
                      noPadding="all"
                      scaleFactor="label"
                      className="bg-surfacecontainerlow border border-color-outlinevariant"
                    >
                      {FONT_SLOTS.slice(0, 2).map(typefaceItem)}
                    </Card>
                  </div>
                  <div>
                    <Card
                      noPadding="all"
                      scaleFactor="label"
                      className="bg-surfacecontainerlow border border-color-outlinevariant"
                    >
                      {FONT_SLOTS.slice(2).map(typefaceItem)}
                    </Card>
                  </div>
                  <div>
                    <div>
                      <h3 className="body-bold mb-xs">Font classes</h3>
                      <p className="subheading color-onsurfacelowest mb-md">Customize provided font classes.</p>
                    </div>
                    <Card
                      noPadding="all"
                      scaleFactor="label"
                      className="bg-surfacecontainerlow border border-color-outlinevariant"
                    >
                      {FONT_GROUPS.map((group, index) => (
                        <ControlListItem
                          key={group.key}
                          isLink
                          onSelect={() => navigatePanel(() => setFontClass(group), "forward")}
                          goldenBoxProps={{
                            className:
                              index < FONT_GROUPS.length - 1 ? "border-b border-color-outlinevariant" : undefined,
                          }}
                          title={group.label}
                          titleMeta={
                            <ResetFieldButton
                              label={`${group.label} typeface`}
                              disabled={state.fontAssignments[group.key] === DEFAULT_FONT_ASSIGNMENTS[group.key]}
                              onReset={() =>
                                dispatch({
                                  type: "SET_FONT_ASSIGNMENT",
                                  group: group.key,
                                  slot: DEFAULT_FONT_ASSIGNMENTS[group.key],
                                })
                              }
                            />
                          }
                          trailingMeta={
                            <div className="flex-h items-center gap-sm">
                              <Icon name="chevron-right" />
                            </div>
                          }
                        />
                      ))}
                    </Card>
                  </div>
                </div>
              )}
              {fontClass && (
                <div className="flex-v gap-lg">
                  <div>
                    <h3 className="body-bold mb-xs">Adjust font properties</h3>
                    <p className="subheading color-onsurfacelowest">
                      Each font class has a line height, weight and letter spacing. Override any of them for this class.
                    </p>
                  </div>
                  <FontClassTokenList
                    group={fontClass.key}
                    onGoToLayoutMode={() =>
                      navigatePanel(() => {
                        setReturnTo(fontClass);
                        setFontClass(null);
                        setSeedRole(null);
                        setScreen(SCREENS.find((item) => item.id === "scaling") ?? null);
                      }, "forward")
                    }
                  />
                </div>
              )}
              {screen?.id === "scaling" && (
                <div className="flex-v gap-lg">
                      <ControlListItem
                        goldenBoxProps={{ noPadding: "all" }}
                        title="Mode"
                        titleMeta={
                          <ResetFieldButton
                            label="mode"
                            // The default is Dynamic, which Tailwind rules out
                            disabled={tailwind || state.layoutMode === DEFAULT_THEME_STATE.layoutMode}
                            onReset={() =>
                              dispatch({
                                type: "SET_LAYOUT_MODE",
                                value: DEFAULT_THEME_STATE.layoutMode,
                              })
                            }
                          />
                        }
                      >
                        <RadioGroup
                          className="mt-md gap-md"
                          aria-label="Mode"
                          value={state.layoutMode}
                          onValueChange={(value) =>
                            dispatch({
                              type: "SET_LAYOUT_MODE",
                              value: value as LayoutMode,
                            })
                          }
                        >
                          {LAYOUT_MODES.map((mode) => {
                            // Tailwind only works with Standard
                            const unavailable = tailwind && mode.value === "dynamic";
                            return (
                              <label
                                key={mode.value}
                                className="items-start"
                                style={unavailable ? { opacity: 0.5 } : undefined}
                              >
                                {/* Centered on the label's first line: half the difference between the subheading line box and the radio's size */}
                                <Radio
                                  value={mode.value}
                                  disabled={unavailable}
                                  // Doesn't shrink when the description beside it wraps to two lines
                                  className="flex-none"
                                  style={{
                                    marginBlockStart: "calc((var(--lk-subheadingBoxHeight) - 1em * var(--lk-halfstep)) / 2)",
                                  }}
                                >
                                  <RadioIndicator />
                                </Radio>
                                <div>
                                  <div className="subheading-bold mb-xs">{mode.label}</div>
                                  <p className="caption color-onsurfacelow">
                                    {unavailable ? "Not available with Tailwind." : mode.description}
                                  </p>
                                </div>
                              </label>
                            );
                          })}
                        </RadioGroup>
                      </ControlListItem>
                  {/* Standard fixes the scale factor at 1.5 (see STANDARD_LAYOUT_TOKENS in theme-css.ts), so there is nothing
                      to set. The saved scale factor is kept for when Dynamic is chosen again. */}
                  {state.layoutMode !== "standard" && (
                    <RangeField
                      goldenBoxProps={{ noPadding: "all" }}
                      title="Global scale factor"
                      description="Lower = Flatter."
                      value={state.scaleFactor}
                      min={1.25}
                      max={2}
                      step={0.001}
                      onValueChange={(value) => dispatch({ type: "SET_SCALE_FACTOR", value })}
                      resetDisabled={state.scaleFactor === DEFAULT_SCALE_FACTOR}
                      onReset={() =>
                        dispatch({
                          type: "SET_SCALE_FACTOR",
                          value: DEFAULT_SCALE_FACTOR,
                        })
                      }
                    />
                  )}
                  <BaseFontSizeSection />
                </div>
              )}
              {seedRole && (
                <div className="flex-v gap-lg">
                  <div>
                    <h3 className="body-bold mb-xs">Map tones per token</h3>
                    <p className="subheading color-onsurfacelowest">
                      Each key color group consists of several tokens. Each token maps to a specific tone from 0 to 100.
                    </p>
                  </div>
                  <TokenToneList groupKey={seedRole.key} />
                </div>
              )}
              {resetTarget && (
                <div className="mt-lg">
                  <Button
                    variant="outline"
                    color="error"
                    className="w-full"
                    label={`Reset ${resetTarget.label}`}
                    onClick={() =>
                      dispatch({
                        type: "RESET_SECTION",
                        section: resetTarget.section,
                      })
                    }
                  />
                </div>
              )}
            </GoldenBox>
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar>
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
        <ScrollAreaCorner />
      </ScrollArea>

      <AlertDialog open={confirmingReset} onOpenChange={setConfirmingReset}>
        <AlertDialogContent render={<Card scaleFactor="title3" opticalCorrection="top" />}>
          <AlertDialogHeader>
            <AlertDialogTitle className="title3-bold mb-2xs">Reset theme?</AlertDialogTitle>
            <AlertDialogDescription className="body mb-sm">
              This resets the whole theme. Proceed?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <div className="flex items-center justify-end gap-sm">
              <AlertDialogClose>Cancel</AlertDialogClose>
              <AlertDialogAction
                onClick={() => {
                  dispatch({ type: "RESET" });
                  setConfirmingReset(false);
                }}
              >
                Reset
              </AlertDialogAction>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={loadFailed} onOpenChange={setLoadFailed}>
        <AlertDialogContent render={<Card scaleFactor="title3" opticalCorrection="top" />}>
          <AlertDialogHeader>
            <AlertDialogTitle className="title3-bold mb-2xs">Couldn&apos;t load that file</AlertDialogTitle>
            <AlertDialogDescription className="body mb-sm">
              It isn&apos;t a theme exported from Customize. Choose the custom-theme.css you downloaded from here.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <div className="flex items-center justify-end gap-sm">
              <AlertDialogClose>OK</AlertDialogClose>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  );
}
