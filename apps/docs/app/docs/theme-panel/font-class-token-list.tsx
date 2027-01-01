"use client";

import { useState } from "react";
import {
  Card,
  Icon,
  GoldenBox,
  IconButton,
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "liftkit";
import { ControlListItem } from "@/components/control-list-item";
import { ResetFieldButton } from "@/components/reset-field-button";
import { RangeField } from "@/components/range-field";
import {
  FONT_CLASS_TOKENS,
  STANDARD_FONT_SIZES,
  defaultFontClassToken,
  scaleSteps,
} from "./font-class-tokens";
import { FontAssignmentSelect } from "./font-assignment-select";
import { DEFAULT_FONT_ASSIGNMENTS } from "./defaults";
import { getWeightsFor } from "./font-catalog";
import { useTheme } from "./theme-context";
import type { FontClassGroup, FontClassTokenKey } from "./types";

/** A number field for one font class token. Edits apply live; the token shows its default until it's changed. */
function TokenInput({
  group,
  token,
  label,
}: {
  group: FontClassGroup;
  token: FontClassTokenKey;
  label: string;
}) {
  const { state, dispatch } = useTheme();
  const def = FONT_CLASS_TOKENS.find((t) => t.key === token)!;
  const overrides = state.fontClassOverrides[group];
  // The mono weight follows the default weight (as --lk-<class>-mono-font-weight does) until it's set itself
  const fallback =
    token === "monoFontWeight" && overrides?.fontWeight !== undefined
      ? overrides.fontWeight
      : defaultFontClassToken(group, token, state.scaleFactor, state.layoutMode);
  const value = overrides?.[token] ?? fallback;
  // What's being typed, so partial entries like "-0." survive until they parse
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <Input
      fontClass="label"
      inputMode="decimal"
      aria-label={`${group} ${label}`}
      // The panel is pinned (see PanelScaleStyle), so this token width stays the same as the scale factor changes
      style={{ width: "var(--lk-base-3xl)" }}
      value={draft ?? value}
      onChange={(event) => {
        const text = event.target.value;
        setDraft(text);
        const next = Number(text);
        if (
          text.trim() === "" ||
          Number.isNaN(next) ||
          next < def.min ||
          next > def.max
        )
          return;
        if (def.integer && !Number.isInteger(next)) return;
        dispatch({ type: "SET_FONT_CLASS_TOKEN", group, token, value: next });
      }}
      onBlur={() => setDraft(null)}
    />
  );
}

/** The three weight tokens, which are picked from the weights the class's typeface ships instead of typed in. */
const WEIGHT_TOKENS: FontClassTokenKey[] = ["fontWeight", "boldFontWeight", "monoFontWeight"];

/** The weight in `weights` closest to `target` (the lower one on a tie). */
function nearestWeight(weights: number[], target: number): number {
  return weights.reduce((best, weight) =>
    Math.abs(weight - target) < Math.abs(best - target) ? weight : best,
  );
}

/**
 * A Select for one of the weight tokens. It lists only the weights the class's typeface has, found through the class's
 * font slot (the mono weight uses the monospace slot). If the stored weight isn't one of them, the closest is shown.
 * Sized like TokenInput.
 */
function WeightSelect({
  group,
  token,
  label,
}: {
  group: FontClassGroup;
  token: FontClassTokenKey;
  label: string;
}) {
  const { state, dispatch } = useTheme();
  const overrides = state.fontClassOverrides[group];
  const fallback =
    token === "monoFontWeight" && overrides?.fontWeight !== undefined
      ? overrides.fontWeight
      : defaultFontClassToken(group, token, state.scaleFactor, state.layoutMode);
  const slot = token === "monoFontWeight" ? 3 : state.fontAssignments[group];
  // An empty Complementary typeface follows the Default one, so it has the same weights
  const family = state.fontFamilies[slot - 1] || (slot === 2 ? state.fontFamilies[0] : "");
  const weights = getWeightsFor(family);
  const value = nearestWeight(weights, overrides?.[token] ?? fallback);
  const items = weights.map((weight) => ({ value: weight, label: String(weight) }));

  return (
    <Select
      items={items}
      value={value}
      fontClass="label"
      onValueChange={(next) =>
        dispatch({ type: "SET_FONT_CLASS_TOKEN", group, token, value: Number(next) })
      }
    >
      <SelectTrigger
        aria-label={`${group} ${label}`}
        // The same width as TokenInput
        style={{ width: "var(--lk-base-3xl)" }}
      >
        <SelectValue />
        <SelectIcon>
          <Icon name="chevron-down" />
        </SelectIcon>
      </SelectTrigger>
      <SelectPortal>
        <SelectPositioner sideOffset={8}>
          <SelectPopup>
            <SelectList>
              {items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  <SelectItemIndicator>
                    <Icon name="check" />
                  </SelectItemIndicator>
                  <SelectItemText>{item.label}</SelectItemText>
                </SelectItem>
              ))}
            </SelectList>
          </SelectPopup>
        </SelectPositioner>
      </SelectPortal>
    </Select>
  );
}

/** The scale steps the font size popover will adjust. */
const STEPS = [
  { key: "whole", label: "Whole" },
  { key: "half", label: "Half" },
  { key: "quarter", label: "Quarter" },
  { key: "eighth", label: "Eighth" },
] as const;

/**
 * The font size stepper: a divide and a multiply button per scale step, shown inside the Font Size item. Each click
 * wraps the class's font size formula (see buildFontSizeFormula).
 */
function FontSizeStepper({ group }: { group: FontClassGroup }) {
  const { state, dispatch } = useTheme();
  const steps = scaleSteps(state.scaleFactor, state.layoutMode);
  return (
    <div className="flex-v">
      <GoldenBox
        scaleFactor="label"
        opticalCorrection="y"
        className=" border-b border-color-outlinevariant"
        noPadding="x"
      >
        <div className="flex items-center justify-between">
          <div className="flex-grow">
            <h3 className="label mr-xl">Scale by step</h3>
          </div>

          <TooltipProvider>
            <Tooltip>
              {/* A plain span trigger, so the tooltip doesn't replace a LiftKit component's data-slot */}
              <TooltipTrigger
                render={
                  <span
                    className="flex items-center gap-2xs color-onsurfacelowest"
                    tabIndex={0}
                  />
                }
              >
                <p className="caption color-primary">What the hell?</p>
                <Icon
                  name="circle-help"
                  color="primary"
                  fontClass="caption"
                  aria-hidden="true"
                />
              </TooltipTrigger>
              <TooltipContent className="max-w-5xl">
                Doing it this way guarantees font sizes stay proportional to the
                global scale factor.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </GoldenBox>
      <GoldenBox scaleFactor="label" opticalCorrection="y" noPadding="x">
        {STEPS.map(({ key, label: step }) => (
          <div key={step} className="flex-h items-center gap-md">
            <h4 className="body mr-lg flex-grow">{step}</h4>
            <span className="caption mono color-onsurfacelowest">
              {steps[key]}
            </span>
            <div className="flex-h items-center">
              <IconButton
                variant="text"
                color="inversesurface"
                iconName="divide"
                aria-label={`Divide ${group} font size by the ${step} step`}
                onClick={() =>
                  dispatch({
                    type: "ADD_FONT_SIZE_STEP",
                    group,
                    stepOp: { op: "divide", step: key },
                  })
                }
              />
              <IconButton
                variant="text"
                color="inversesurface"
                iconName="x"
                aria-label={`Multiply ${group} font size by the ${step} step`}
                onClick={() =>
                  dispatch({
                    type: "ADD_FONT_SIZE_STEP",
                    group,
                    stepOp: { op: "multiply", step: key },
                  })
                }
              />
            </div>
          </div>
        ))}
      </GoldenBox>
    </div>
  );
}

/** One item per editable property of a font class, in a Card: which font family it uses, then its tokens. Letter spacing is a RangeField (number and slider). */
export function FontClassTokenList({
  group,
  onGoToLayoutMode,
}: {
  group: FontClassGroup;
  /** Opens the Scaling screen, where the Layout mode is set. Adds the link to the Font Size description. */
  onGoToLayoutMode?: () => void;
}) {
  const { state, dispatch } = useTheme();
  return (
    <Card
      noPadding="all"
      scaleFactor="label"
      className="bg-surfacecontainerlow border border-color-outlinevariant"
    >
      <ControlListItem
        goldenBoxProps={{ className: "border-b border-color-outlinevariant" }}
        title="Font Family"
        description="Which of the three typefaces this class uses."
        titleMeta={
          <ResetFieldButton
            label={`${group} font family`}
            disabled={state.fontAssignments[group] === DEFAULT_FONT_ASSIGNMENTS[group]}
            onReset={() =>
              dispatch({
                type: "SET_FONT_ASSIGNMENT",
                group,
                slot: DEFAULT_FONT_ASSIGNMENTS[group],
              })
            }
          />
        }
      >
        <FontAssignmentSelect
          label={group}
          slot={state.fontAssignments[group]}
          onChange={(slot) => dispatch({ type: "SET_FONT_ASSIGNMENT", group, slot })}
        />
      </ControlListItem>
      {FONT_CLASS_TOKENS.map((def, index) => {
        const goldenBoxProps = {
          className:
            index < FONT_CLASS_TOKENS.length - 1
              ? "border-b border-color-outlinevariant"
              : undefined,
        };
        if (def.key === "letterSpacing") {
          return (
            <RangeField
              key={def.key}
              goldenBoxProps={goldenBoxProps}
              title={def.label}
              description={def.description}
              value={
                state.fontClassOverrides[group]?.[def.key] ??
                defaultFontClassToken(group, def.key, state.scaleFactor, state.layoutMode)
              }
              min={def.min}
              max={def.max}
              step={def.step}
              onValueChange={(value) =>
                dispatch({
                  type: "SET_FONT_CLASS_TOKEN",
                  group,
                  token: def.key,
                  value,
                })
              }
              resetDisabled={
                state.fontClassOverrides[group]?.[def.key] === undefined
              }
              onReset={() =>
                dispatch({
                  type: "CLEAR_FONT_CLASS_TOKEN",
                  group,
                  token: def.key,
                })
              }
            />
          );
        }
        // Dynamic sizes are multiples of the scale factor's steps, so they're stepped. Standard sizes are plain numbers
        // (rem, or em for the classes that follow the surrounding text), edited like the other tokens below.
        if (def.key === "fontSize" && state.layoutMode !== "standard") {
          return (
            <ControlListItem
              key={def.key}
              goldenBoxProps={goldenBoxProps}
              title={def.label}
              description={
                <>
                  {def.description} To set font size in rem, set Layout Mode to Standard.{" "}
                  {onGoToLayoutMode && (
                    <button
                      type="button"
                      className="theme-panel-text-link"
                      onClick={onGoToLayoutMode}
                    >
                      Go to Layout Mode
                    </button>
                  )}
                </>
              }
              titleMeta={
                <ResetFieldButton
                  label={`${group} ${def.label}`}
                  disabled={(state.fontSizeSteps[group] ?? []).length === 0}
                  onReset={() =>
                    dispatch({
                      type: "RESET_SECTION",
                      section: { scope: "fontSize", group },
                    })
                  }
                />
              }
            >
              <FontSizeStepper group={group} />
            </ControlListItem>
          );
        }
        const standardSize = def.key === "fontSize" ? STANDARD_FONT_SIZES[group] : null;
        return (
          <ControlListItem
            key={def.key}
            goldenBoxProps={goldenBoxProps}
            title={def.label}
            description={standardSize?.unit === "rem" ? "Size in rem, a multiple of the root font size." : def.description}
            titleMeta={
              <ResetFieldButton
                label={`${group} ${def.label}`}
                disabled={
                  state.fontClassOverrides[group]?.[def.key] === undefined
                }
                onReset={() =>
                  dispatch({
                    type: "CLEAR_FONT_CLASS_TOKEN",
                    group,
                    token: def.key,
                  })
                }
              />
            }
            trailingMeta={
              <div className="flex-h flex-row items-center gap-sm">
                {WEIGHT_TOKENS.includes(def.key) ? (
                  <WeightSelect group={group} token={def.key} label={def.label} />
                ) : (
                  <TokenInput group={group} token={def.key} label={def.label} />
                )}
              </div>
            }
          />
        );
      })}
    </Card>
  );
}
