# LiftKit design system: questions and answers

**Sources read:** docs pages on the `pr238` branch (`apps/docs/app/docs/design-system`, `getting-started`, `install`, `quick-start`) and `packages/liftkit/src/css/liftkit-core.css` (810 lines).
**Recorded in order.** Each entry has the question, why I'm asking (the gap or mismatch I found), and an answer field to fill in as we go.

---

## A. The core model

### Q1. Is "a set of tokens" the whole system?
- **Why:** The preface says LiftKit "is a set of tokens" in one file. The getting-started page also covers components and utility classes. Which one should I treat as the core?
- **Answer:** Tokens are the core. Utility classes are shortcuts for using the tokens.

### Q2. Where are the "layout" and "lighting" rule groups documented?
- **Why:** The preface says the system has four rule groups: color, typography, layout, and lighting. The docs only cover color and typography in depth. Shadows (lighting) and spacing/layout rules have no page.
- **Answer:** Not documented yet. The layout and lighting docs haven't been written.

### Q3. Which two values do I set by hand?
- **Why:** `liftkit-core.css` says "these are the only two you set manually" right after `--lk-scalefactor`. The two lines nearby are `--lk-scalefactor` and `--lk-base-font-size`, but the docs only mention the first.
- **Answer:** The two manual values are the root font size and the global scale factor, both at the top of the core file. The "set manually" comment is outdated because the Customizer now writes them.

---

## B. Scale factor and steps

### Q4. Is 1.618 the recommended default, and what breaks if I change it?
- **Why:** The docs say the default is phi and that 1.25 "gives you easier computed values." Do the component layouts depend on phi, or is any value safe?
- **Answer:** Nothing depends on phi, and any scale factor is safe. The docs are wrong that 1.25 gives easier numbers: exponents and square roots produce messy decimals at any value. Docs need fixing.

### Q5. Are the step formulas intentionally inconsistent?
- **Why:** `--lk-halfstep` wraps its formula in `calc(round(...))`, but `--lk-quarterstep` and `--lk-eighthstep` don't. Also, the comments next to these lines look shifted by one line (for example, the comment for halfstep says "sqrt wholestep 1.128").
- **Answer:** Leftover mess. The inconsistent formula wrapping and the shifted comments both need cleanup. The user will revisit the syntax.

### Q6. Is the fluid font size meant to be used?
- **Why:** The CSS defines `--lk-fluid-font-size` (clamped between 14px and 17px) and says it can be used as `--lk-base-font-size`. The default is `1rem`. The docs don't mention the fluid option at all.
- **Answer:** Supported. The docs should mention it eventually.

---

## C. Size ladder

### Q7. What is each size token for?
- **Why:** The docs say one ladder covers "gaps, padding, margins, widths and border radii." The CSS has 5xs through 5xl. There's no guidance for which step to use for which job (for example, card padding vs. gap between items vs. button radius).
- **Answer:** Depends on context. Spacing is two systems. (1) The global size steps behave like a normal fixed-unit scale. (2) Utility classes on text resolve against that element's font size. Medium (1em) is the default unit, and everything else is a multiple or factor of it.

### Q8. When do I use the `-unitless` versions?
- **Why:** The CSS has unitless versions for `sm`, `xs`, `2xs`, `lg`, `xl`, and `2xl`, and warns that division and multiplication in `calc()` need unitless numbers. There's no example of when this comes up in practice.
- **Answer:** Only for custom calculations. The core file also uses them internally because other tokens reference them.

### Q9. Do the 4xs and 5xs sizes still work at other base sizes?
- **Why:** The CSS comments say these are about 2px and 1px only "when 1rem = 16px." If I use a fluid base or a different scale factor, what do they become?
- **Answer:** 4xs and 5xs are the next steps down the same ladder, with no special calculation. They're always tiny, usually about 1 to 2px, and the comment is a hint, not a rule. Claude's note: in the CSS they are the scale factor to the -5 and -6 powers, not roots.

---

## D. Typography

### Q10. What is each font class for?
- **Why:** There are 12 classes: display1, display2, title1, title2, title3, heading, body, callout, subheading, label, caption, and capline. The docs never say which to use for a button label, a card title, or a form label.
- **Answer:** Roles are loose, since typography tokens can't always map to one use. Display 1 and 2: huge text. Title 1 to 3 and heading: titles and headings, used interchangeably. Body: default for content and long text. Callout: rare, between body and subheading. Subheading: small auxiliary text or a smaller body. Label and caption: match their names. Capline: short eyebrow labels at the top of panels and containers.

### Q11. What's the real size order?
- **Why:** By my calculation from the CSS, in em: display1 4.236, display2 2.618, title1 2.058, title2 1.618, title3 1.272, heading 1.128, body 1.000, callout 0.941, subheading 0.886, label 0.834, caption 0.786, capline 0.786. Is this the intended hierarchy, and is callout meant to sit just under body?
- **Answer:** Heading, body, callout, subheading is the correct order. Some token lists show them out of order, and the user will update those lists to match the docs. Claude's calculated sizes in em: display 1 about 4.24, display 2 about 2.62, title 1 about 2.06, title 2 about 1.62, title 3 about 1.27, heading about 1.13, body 1.0, callout about 0.94, subheading about 0.89, label about 0.83, caption and capline about 0.79.

### Q12. How do caption and capline differ?
- **Why:** Both are set to `1em / halfstep`, so they share a size. Their line heights and letter spacing differ (capline has positive letter spacing, 0.0618em), but I can't tell what capline is meant to be used for.
- **Answer:** Capline forces uppercase text, which is why it uses positive letter spacing. Caption is normal case. The uppercase rule lives in the utility classes, not the core file.

### Q13. Where is "each font class redefines the smaller and larger steps" implemented?
- **Why:** The design-system page says each font class redefines the spacing steps from its own line height, so spacing inside a heading follows the heading's type. In `liftkit-core.css`, the `--lk-base-*` tokens are global, and nothing here redefines them per class. Is that done in a component or utility stylesheet?
- **Answer:** Confirmed. The per-class redefinition of the spacing steps happens in the utility classes. Claude checked: typography.css redefines the --lk-base-* steps from each class's line height.

### Q14. What are the optical offsets for?
- **Why:** There are `--lk-<class>-offset` tokens for every font class. The docs mention "optical offsets," but never say what reads them or how.
- **Answer:** Optical offsets cancel the extra vertical space that a text element's line height adds inside a container. For example, a title at the top of a card sits lower than its padding suggests. The offset tells GoldenBox how much to reduce padding on that side.

### Q15. Why does display1 use a different line height?
- **Why:** Display1 uses `quarterstep` (1.128) as its line height. Every other class uses `halfstep` (1.272), except body, which uses `wholestep`. Is the tighter display1 line height deliberate?
- **Answer:** Deliberate. Display 1 uses the tighter quarter step because very large text rarely wraps and looks odd spaced far apart. Body uses the looser whole step because long multi-line text needs breathing room. Everything else uses the half step because it's rarely long-form and layouts need it compact. These are manual exceptions based on use case.

### Q16. How do I set the second font family, and which classes use it?
- **Why:** The CSS has `--lk-font-family-1`, `-2`, and `-3`, plus per-class variables such as `--lk-<group>-font-family`. The docs don't explain the complementary font. Does the Customizer write these for me, or do I write them by hand?
- **Answer:** Both ways work. The Customizer writes the font families, or you can edit them in the core file later. If you change the complementary font by hand, you must also update the per-class tokens that map it to specific font classes.

### Q17. What do the `-mono` variants do?
- **Why:** The CSS has monospace weight tokens (`--lk-*-mono-font-weight`) and a monospace stack in `--lk-font-family-3`. The docs don't mention mono at all. Is there a class I'd use, such as `body-mono`?
- **Answer:** Any font class group can be switched to a monospace variant by adding the suffix -mono (for example caption-mono or body-mono). The variant uses --lk-font-family-3. Claude confirmed the naming in typography.css, so the open flag is resolved.

### Q18. Can I change the bold weights globally?
- **Why:** Bold variants are 600 for most classes and 700 for display1, display2, and label. There's no note on whether these are intentional or a starting point.
- **Answer:** Deliberate. You can change them, but there is no single bold token. You have to update each font class.

### Q19. What does `font-size-adjust: 0.545` do?
- **Why:** It's set on `:root` with a comment-free value. It's an unusual choice, and I need to know whether it changes how all text renders or only the fallback font.
- **Answer:** It keeps proportions optically consistent when the typeface changes. LiftKit was designed around Inter, and without font-size-adjust, swapping typefaces breaks the proportions between whitespace and font size.

---

## E. Color

### Q20. Which color role should I use for which job?
- **Why:** The docs list the roles and their `on` partners, but not how to use them. For example: which role for a primary button, a card background, a border, or a muted label?
- **Answer:** Resolved. Placeholder purposes were filled by matching the error token wording (for success, warning, and info) and the primary fixed wording (for secondary and tertiary fixed). Focus indicators moved from primary to tertiary. The inverse tokens are described as the opposite color mode's tone. Outline tokens belong to the neutral variant group, which is correct as written in the group guide.

### Q21. Are the "fixed" roles and the less common roles supported?
- **Why:** The CSS defines `primaryfixed`, `primaryfixeddim`, `secondaryfixed`, `tertiaryfixed` and their `on` variants, plus `outline`, `outlinevariant`, `scrim`, `shadow`, and `inverseprimary`. The color table in the docs leaves most of these out. Are they meant for public use?
- **Answer:** Yes. The fixed roles and the less common roles are supported for public use.

### Q22. Why don't all roles have a container pair in the color groups?
- **Why:** `lk-colorgroup--secondary`, `--warning`, and `--info` set a `tokencontainer` pair, but `--primary` and `--error` don't. Is that deliberate, or should every role have a container?
- **Answer:** Correction: primary and error do have container pairs. Their containers are separate classes (lk-colorgroup--primarycontainer, lk-colorgroup--errorcontainer). Secondary, warning, and info bundle the container variables into the base class. Decision: every role should use the same pattern. FLAG for later: normalize the color group classes.

### Q23. Is there a manual light/dark toggle, or only the system setting?
- **Why:** The tokens switch only on `prefers-color-scheme`. The docs site has a `color-mode-switch` component, but the CSS doesn't show a class or attribute that forces a scheme. How does the toggle work, and can I use it in my app?
- **Answer:** LiftKit has no built-in way to force one mode over the other. Developers have to force a mode in their own global CSS. FLAG for later: check how the docs site's color-mode switch component is implemented, since the CSS doesn't show how it forces a mode.

### Q24. Are `onsurfacelow` and `onsurfacelowest` meant to pass contrast?
- **Why:** They are `onsurface` at 72% and 62% opacity. The docs say each step has less contrast. Do they still meet WCAG AA on every surface role, including the dark ones?
- **Answer:** Not a design goal. The creator doesn't care about contrast, and these tokens may not meet WCAG AA on every surface, including dark ones. Note: faded text is hard to read for some users, including people with low vision. Revisit if LiftKit is published for other developers.

### Q25. Where do the default colors come from?
- **Why:** The docs say the Customizer derives every role from a seed color using a Material-style method. Are the defaults in `liftkit-core.css` the output of a specific seed? If so, which one?
- **Answer:** The default colors are monochrome. The defaults come from black, and the palette has no blue. The earlier brand-blue note was wrong.

---

## F. Layout, spacing, and sizing

### Q26. Why are borders fixed at 1px when everything else is em-based?
- **Why:** The docs say "everything's em based." The CSS sets `--lk-border-width: 1px` and says borders "follow neither the font size nor the scale factor." Is that the rule for all borders?
- **Answer:** Yes, borders are fixed at 1px. Borders were originally tied into the token system, but multiple border widths are rare in modern design systems, and deriving a width just slightly above or below 1px added nothing. DOCS TODO: mention the history and the fixed-width rule in the docs.

### Q27. What is GoldenBox, and when should I use it?
- **Why:** The docs mention GoldenBox as a layout primitive with `scaleFactor` and `opticalCorrection` props. It isn't documented in the design system section, and I don't know whether it's the way to lay out a page.
- **Answer:** GoldenBox is a div that applies optically corrected padding and border radius for the given scaleFactor. It's what makes optical corrections work on Card components. Its padding and border radius derive from the computed line height, in pixels, of the given font class, instead of from 1rem.

### Q28. Is there a max-width or container token?
- **Why:** The docs mention a `w-3xl` utility, but there's no token or rule for page width or content width.
- **Answer:** No page-width or container token ships out of the box. To constrain the page or a content column, you write your own CSS.

### Q29. What does each optical correction option do?
- **Why:** The props are `top`, `bottom`, `x`, `y`, `all`, and `none`. The docs don't say what each one changes, or how much.
- **Answer:** An optical correction reduces the padding on the selected side by the difference between the font class's line height and its cap height. The calculation assumes a font-size-adjust aspect ratio of 0.545, or whatever the default is. Its purpose is to correct extra spacing caused by line height.

### Q30. Which utility classes exist, and where do I add new ones?
- **Why:** The quick start says "You will almost certainly need to add more utility classes," and to import them "somewhere" in global CSS. There's no list of the existing ones, and no file or convention for adding new ones.
- **Answer:** Developers add their own utility classes in their own CSS files, defined anywhere, then import those files in the global CSS after LiftKit's import so they take precedence. For now. FLAG for later: this is the current workaround and may change.

### Q31. How do utility classes interact with component styles?
- **Why:** The docs say component styles use `:where()` so that utilities win without `!important`. Does that hold for every component, including ones that set `data-slot` styles?
- **Answer:** Yes. Component styles use :where() for every component, so utility classes win without !important.

---

## G. Lighting and shadows

### Q32. Which shadow should I use for which element?
- **Why:** The CSS defines six shadow sizes (`xs` through `2xl`) and a contact shadow, but the docs don't mention shadows. Which size should cards, popovers, and modals use?
- **Answer:** Shadows represent elevation. The developer decides which shadow each component uses. To change a component's default shadow, run `npx liftkit add [component]` and edit the copied code. FLAG for later: the quick start says there's no other way to install yet, and this command contradicts that. Check it and update the docs.

### Q33. Is the 61.8% shadow opacity in light mode intentional?
- **Why:** The CSS derives shadow opacity from the scale factor, so the largest shadow is 61.8% and each smaller one drops by a whole step. Dark mode uses 80%. Is that the intended look?
- **Answer:** Intentional, but it isn't magic. The 61.8% value is an easter egg tied to the scale factor.

### Q34. Is the contact shadow applied to every shadow or only as an option?
- **Why:** Every shadow token includes `--lk-contact-shadow`, a 1px hairline around the element. Do I get that border on every shadowed element, and can I turn it off?
- **Answer:** The contact shadow is applied to every element. Turning it off means modifying the shadow utility class CSS file. FLAG for later: the method for turning it off is TBD and needs more work.

### Q35. Is the reduced dark-mode blur permanent?
- **Why:** The CSS has a TODO saying dark mode blur is reduced to limit banding, and that 2xl still bands. Is this final, or will the values change?
- **Answer:** Final. Dark mode blur stays reduced.

---

## H. Components and props

### Q36. What are the default `fontClass` and `variant` for `Button`?
- **Why:** The quick start says the default `fontClass` is `body`. The getting-started example uses `fontClass="label"`, and the install example uses `variant="fill"`. Which values are valid, and what's the default?
- **Answer:** The values used in the docs (label, fill) are valid. The defaults are fontClass body and variant fill.

### Q37. Does `Button` take `label` or children?
- **Why:** The install page uses `<Button label="Hello" ...>`. The getting-started page uses children (`<Button ...>Save</Button>`). Which one is supported?
- **Answer:** The creator is fairly sure Button supports both label and children. The intended behavior is that Button takes only label. TODO: remove children support from Button and update the docs to match.

### Q38. Do all components share the same styling props?
- **Why:** `Card` takes `color`, `scaleFactor`, and `opticalCorrection`. I don't know whether `Button`, `Input`, and the others accept the same set.
- **Answer:** Not all components share these props. Checked against the docs pages and the source. color: badge, button, card, icon, icon-button. fontClass: avatar, badge, button, icon, icon-button, input, number-field, select, table, textarea. scaleFactor and opticalCorrection: only card and goldenbox. TODO: document the props that the source has but the docs don't list (avatar, icon, and icon-button fontClass; icon and icon-button color), and add a docs page for Card that covers scaleFactor and opticalCorrection.

### Q39. Is there a per-component reference page with the props for each component?
- **Why:** The docs have one page per component, generated from `meta.ts` and a demo. Is the props table complete for every component, or only some?
- **Answer:** The creator says the props table is complete for all components. The creator plans another pass later. Note: a spot check still finds no fontClass or color in avatar's docs, and no Card page. Revisit during that pass.

---

## I. Customizer and theme export

### Q40. What's the right way to apply an exported theme?
- **Why:** The Customizer exports `liftkit-theme.css` to replace `liftkit-core.css`. I'm installing the package from npm, so I can't edit that file in `node_modules` and expect it to survive an update. Should I import the exported CSS after `liftkit/styles.css`, or replace the file?
- **Answer:** TBD. FLAG for later: decide how an exported theme gets applied, either by importing it after styles.css or by replacing the core file.

### Q41. Is there a CLI that applies a theme, and is it in the package?
- **Why:** The CodeRabbit summary in the PR mentions a command-line tool that applies exported themes, with a dry-run option. The install docs don't mention it.
- **Answer:** TBD. The creator remembers there is something related, but not what it is or how it will change. FLAG for later: find out whether a theme CLI exists and what it does.

### Q42. Are the Customizer presets part of the npm package, or only the docs site?
- **Why:** The theme panel has presets in `presets.ts`. I need to know whether those come with `liftkit` or only exist on the docs site.
- **Answer:** The Customizer presets exist only on the docs site, and that is intentional.

---

## J. Stability and project status

### Q43. Which parts are stable enough to build on right now?
- **Why:** The install page says v2 is alpha and the API may change. Are the tokens more stable than the component props? Are token names likely to change before a final release?
- **Answer:** Token names are unlikely to change. The whole library is as stable as it's going to get for now. It's fine for solo projects, with small things expected to shift.

### Q44. Is there a changelog or migration note for v1 to v2?
- **Why:** The PR replaces the entire v1 codebase. If I'm starting fresh, I don't need this, but if I've seen v1 examples, I'll want to know what's different.
- **Answer:** No changelog or migration note exists yet. FLAG for later: write a v1-to-v2 changelog or migration note.

---

## K. Housekeeping

### Q45. Is `font-smooth: never;` intentional?
- **Why:** It isn't a standard CSS property, so browsers will ignore it. It's probably a leftover.
- **Answer:** Probably a leftover. Remove it during cleanup.

### Q46. Does the npm package include the agents file?
- **Why:** The quick start says LiftKit ships an `AGENTS.md`. In the PR, the file is `apps/docs/agents.md`, inside the docs app, with a lowercase name. Is there one in the published package?
- **Answer:** Yes, the published package will include the agents file, but it doesn't yet. FLAG for later: the file is currently apps/docs/agents.md, so confirm the name and location when it's added to the package.

### Q47. Which dependencies are required, and which are optional?
- **Why:** The quick start lists Base UI, Material Color Utilities, and Lucide React as included. The install page doesn't say whether they're installed automatically or need to be added as peer dependencies.
- **Answer:** All required dependencies (Base UI, Material Color Utilities, and Lucide React) are installed automatically.
