# Flavio UI/UX design specification

This is the design standard for the browser application, including the foundation preview. It interprets [product requirements](PRODUCT-REQUIREMENTS.md) UX1–4, UI1–2, PRIV3, ASSET1 and PERF2. The [catalog](TOOL-CATALOG.md) owns scope and the [acceptance criteria](ACCEPTANCE-CRITERIA.md) own release gates. A design pattern is not authorization to build a feature.

## Find a task, understand it, act

- **Organize by category.** Keep Catalog and Privacy & data in primary navigation. Use a separate, named group of category buttons derived from the catalog, not a sidebar entry per tool. Start with All tools, followed by the seven [catalog categories](TOOL-CATALOG.md#sidebar-categories) in order. Keep empty categories selectable with a zero total. Display “No tools available yet” and announce the category, distinct from “No matching tools” in a populated category. Show totals for the entire category on desktop, not the number matching a search. Distinguish selection with shape or underline, weight and `aria-pressed`, never color alone.
- **Search locally.** Combine the active category with name, category, description and keyword matches. Preserve the query while changing filters. Show the selected heading and announce the filtered count without moving focus. For no results, offer one action that clears both filters and focuses search. Leaving the catalog discards the query and selection; choosing a category from another page opens that category. Do not log queries, infer favorites or store recent activity. Recents would require a separate privacy decision and clearing controls.
- **Make destinations predictable.** Use one link per card, with a readable name, short purpose, availability and category. No nested actions. Marks and arrows are decorative. Allow long names and unbroken strings to wrap; never crop essential information. The foundation labels every preview Upcoming and explains its unavailability before offering any inputs. Show only usable tools at launch.
- **Preserve orientation.** Use a skip link, named navigation, one main landmark and one page heading. On the catalog use a second-level results heading and third-level tool names. On navigation update the document title, focus main and return to the top. Provide Back to catalog on secondary and unknown pages. Filtering is not a page transition.
- **Future working tools** follow the [workflows](USER-WORKFLOWS.md): explain constraints before input, put the primary action next to the input, distinguish result from source and make copy or download explicit. Keep destructive reset separate. Preserve input on recoverable failure, associate a plain-language error and remedy with its field, announce progress and offer cancellation for long work. No onboarding or permission prompt before it is needed.

## Layout and type

Use [the shell](../../src/App.vue) and [catalog](../../src/ToolCatalog.vue) as reference screens. The following dimensions are the starting implementation, not fixed device assumptions. Prefer natural wrapping and content height over a new breakpoint or smaller text.

| Space | Rule |
| --- | --- |
| Wide workspace | Center at 92% width, capped at 78rem. Reserve 14rem for categories and the local-search explanation. Keep the main column shrinkable and reading pages at most 42rem wide. |
| Under 52rem | Move categories above catalog search as wrapping text controls. Omit decorative art, totals and secondary-page sidebar; retain navigation back to the catalog. |
| Under 42rem | Collapse primary links into a native Menu/Close button with expanded state and controls association. Escape closes it and restores trigger focus. Keep theme selection available when collapsed. |
| Results | Fit as many 15rem columns as space permits, down to one narrower column. Use a 1rem gap, 1.25rem card padding and a 32rem card cap. Keep the category at the foot of each card. |

Use local system sans-serif throughout; reserve system monospace for symbolic marks or technical content. Default body and input size is 1rem. Use 1.5–1.6 line height for prose, .8125–.9375rem for supporting labels, 1.125rem for card titles, 1.25rem for section headings and 2–3.5rem for the main heading. Use weight and spacing before adding color. Start spacing at .25rem, group related elements with .5–1rem gaps and separate sections by 1.5–2rem. Use .625rem control corners and .875rem panels. Do not require a downloaded font, icon library or animation engine.

## Color and identity

Use the original local [Flavio mark](../../public/flavio.svg) with the wordmark. Hide redundant icons and illustration from assistive technology. Deep blue establishes identity; cream and neutral surfaces carry most of the screen. Use yellow for small markers and red-orange for punctuation or illustration, not normal light-theme text or a standalone warning. Avoid gradients, glass effects and competing accents. These are Flavio's initial interpretations of the color direction, not sampled brand values. Keep [CSS tokens](../../src/style.css) and this table in sync.

| Role | Light | Dark |
| --- | --- | --- |
| Paper / panel | `#faf8f1` / `#ffffff` | `#10192b` / `#192740` |
| Ink / muted | `#122650` / `#505d74` | `#fffaf0` / `#c0cbe1` |
| Decorative line / essential control border | `#d9dce2` / `#737f95` | `#374966` / `#91a3c4` |
| Accent and selected fill / on selected | `#163b91` / `#ffffff` | `#a9c7ff` / `#10192b` |
| Tint / yellow / spark | `#e7efff` / `#ffd056` / `#e64d26` | `#263c62` / `#ffd056` / `#ff774e` |

Pair tinted marks with accent and yellow marks with deep ink in both themes. Decorative separators must not be the only cue identifying a control. System follows device changes; Light and Dark override it. Explain local storage, respect denied writes, synchronize saved changes across tabs and report unsuccessful clearing honestly. Confirm scoped clearing; never imply browser history or downloads are erased.

## Interaction and accessibility

Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Use native links for navigation and buttons for actions, with persistent accessible names independent of placeholder text. Keep logical Tab order, visible keyboard focus (3px outline with 3px offset on the control or search container), and no hover-only information. Aim for at least 44 CSS pixels of target height at default size. Preserve browser zoom and forced colors. Use polite status for routine changes and alerts for blocking errors. Test contrast against actual adjacent surfaces: 4.5:1 for ordinary text, 3:1 for large text and essential non-text cues including focus. Test hover, selected, placeholder and both themes.

| Intent | Permitted behavior |
| --- | --- |
| Indicate a card opens a page | With no reduced-motion preference, ease border color and translate the arrow .2rem over 140ms on hover or keyboard focus. Keep the focus ring immediate. |
| Confirm an explicit action | A single pulse or icon crossfade may accompany a textual success message after confirmed success. Never indicate completion before the action succeeds. |
| Orient after a change | Stage focus only after the destination exists. Do not delay input for animation, focus each intermediate step or move focus on each keystroke. |
| Exceptional reveals | Rubber-band motion and masked reveals are off by default. Require a demonstrated usability benefit and a static equivalent before adoption. |

Default to static feedback. Under reduced motion remove nonessential transitions and transforms, retaining focus, text and state. Avoid looping decoration and layout animation. Prefer short opacity or transform changes; check for layout shifts and input delays on constrained devices before adding effects.

## Review before extending

1. Exercise the real shell, search, category controls, card, empty state and privacy controls before extracting components. Introduce shared patterns only for demonstrated repetition. Keep processing engines out of the shell.
2. Run the [browser regressions](../../tests/shell.spec.ts). At 320 CSS pixels, around both breakpoints and on desktop, test a long unbroken title, 200% text enlargement and browser zoom separately. Check opened menus, focus outlines, wrapping and touch access without clipping or page-wide horizontal scrolling. Verify forced colors, both themes and reduced motion.
3. Manually follow the keyboard path from skip link through search, results, destination and recovery. Repeat with a screen reader and a physical touch device. Verify the selected category, count, storage messages and errors are understandable without color, sound or motion. Record environment, failures and remaining gaps; automated layout checks are not a visual or accessibility sign-off.
4. For usability review, ask participants to find a formatter by category, recover from a failed search and explain what is stored. Use synthetic tasks and consent, not product analytics. Record observed friction separately from design hypotheses. Update this standard and affected checks when a pattern changes.

## Research basis

[Design Methods](https://www.designmethods.co.uk/) informed the review process, not the visual assets or product scope. [UX research](https://www.designmethods.co.uk/ux-research) informs task observation; [UX strategy](https://www.designmethods.co.uk/ux-strategy) informs prioritizing discovery and recovery; [UX design](https://www.designmethods.co.uk/ux-design) informs categories, navigation and feedback. [UI design](https://www.designmethods.co.uk/ui-design) informs hierarchy, contrast and responsive layout. Use [general skills](https://www.designmethods.co.uk/general-skills) for critique and the [reading list](https://www.designmethods.co.uk/reading-list) for further study. No participant study is claimed.
