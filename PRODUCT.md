# Croquis product requirements

## First version

- Fill the screen with a white dotted canvas. Drag to draw. Pan and zoom with photo-like gestures. Keep the drawing intact when switching between portrait and landscape.
- Aim for the natural feel of [PencilKit](https://developer.apple.com/documentation/pencilkit/drawing-with-pencilkit) or [Excalidraw](https://excalidraw.com/). Offer marker and pen in Natural (`#232323`) and Accent (`#0117E6`), plus an eraser. Start with the Natural marker.
- Float a small rounded toolbar near the lower left by default. Keep the rest of the canvas clear for drawing and screenshots.
- Animate a separate glass Locate control in at the opposite bottom corner when panning or zooming leaves the drawing entirely out of view. Align it with the bottom of the main toolbar. Tap it to ease the pan and zoom into a view of the full sketch above the toolbar in at most 500 ms. Use an instant fit with reduced motion. Locate leaves drawing history intact.
- Support installation on a smartphone and offline use after installation. Keep drawing data on the device. No AI required.
- Use the first supported browser language, matching regional variants to English, French, or Spanish and falling back to English. All three languages cover the interface, accessibility labels, install help, and user guide offline. Browser language changes update the interface in place and preserve drawing history.

## Motion

- Animate transitions into and out of every view and between UI states. Honor the system’s reduced-motion preference with an instant transition.

## Toolbar

- Use translucent CSS glass for the floating toolbar, tool picker, and carousel. Use solid white for these controls if backdrop filtering is unavailable or reduced transparency is enabled.
- Animate toolbar presses and panel transitions with Motion. Keep the History panel and Settings sheet visible as they ease back into the toolbar. Skip these animations when reduced motion is enabled.

- Show markers as colored discs, pens as colored dots in white discs with a `#DEDEDE` outline, and the eraser as an eraser icon.
- Tap the current tool to expand the toolbar horizontally. Tap a tool to select it and collapse the toolbar.
- Swipe horizontally anywhere on the toolbar to expand it to about twice its usual height. Scroll a compact looping carousel above the thumb, with a 1px grey divider inset 12px from the top and bottom on either side of Settings, the last item. Start with the current tool centered. On release, ease the nearest item into the circular selection outline, which matches the preferences selection style. Crossfade the carousel icons into the compact toolbar controls as the panel morphs back.
- Open the Croquis sheet from the gear in the tool picker or carousel. The toolbar morphs into a content-sized sheet that meets both sides and the bottom of the viewport. Only its top corners are rounded. A scrim dims the drawing behind it. The Save control uses a white checkmark on black-tinted glass and returns to the drawing. It stays visible as the content scrolls on shorter screens.
- Allow native browser zoom in the Croquis sheet. Keep custom touch gestures scoped to the drawing canvas and toolbar.
- The Croquis sheet uses a solid light grey background (`#F2F2F7`), 16 px horizontal padding, and white cards with 24 px corner radii for About and Preferences. Leave 24 px above, below, and between the sections. The 32 px title aligns with the 14 px section headings and is vertically centered alongside Save. Rows are at least 56 px high. Their labels and build metadata use 18 px text, with 16 px of padding at the trailing edge. About lists User guide, Share app, and GitHub in that order, each preceded by a 16.8 px icon that defaults to the row text color and uses a 1.5 px stroke. Inset dividers use `#E7E7E8` and align with the text in the About rows. Share app opens the device’s share sheet with the published Croquis URL, or copies the URL if native sharing is unavailable. The GitHub row links to the repository. Published builds show the GitHub Actions run number and UTC build date in grey at the end of the GitHub row, formatted as `Build 123 • 2026-jan-01` in every language.
- User guide opens an offline guide within the same sheet. It explains drawing and erasing, switching tools, panning and zooming, and undoing or rewinding. Back returns to the Croquis sheet.
- Preferences groups Accent color, Paper pattern, and Handedness. The three labels share a column sized to the longest label, with a 12–48 px gap before their controls depending on screen width. Each row shows only the selected value at its trailing edge in a rounded 24 px preview with a 1.6:1 aspect ratio. Tapping anywhere opens a single-select menu. Where customizable selects are supported, the menu fits its contents and opens above the current value, aligned to its trailing edge. It opens and closes with a short fade and scale transition. The menu shows previews twice the size of the row preview alongside option names and outlines the selected preview in black. Other browsers use their native text picker. Accent choices are blue (`#0117E6`), red (`#FF2400`), orange (`#FF8200`), lime (`#E3FC01`), and green (`#00EA81`). The current accent applies to all accent marker and pen strokes, including existing strokes and strokes shown while rewinding. Paper samples offer dot grid, horizontal lines, square grid, and plain white. Blue and dot grid are the defaults.
- Handedness previews the current choice with a left- or right-hand icon and defaults to right-handed. Left-handed mode mirrors the toolbar, tool picker, carousel, and history panel, and moves Locate to the opposite corner. All three preferences are saved locally and restored on reload and reopening, including offline.
- Swipe vertically anywhere on the toolbar to morph it into a history panel the same width as the toolbar when edits exist. Center the timeline horizontally in the panel and keep it within half the visible viewport height. A black dash tracks the preview position. Drag up to preview earlier states and back down to restore edits before release. Release to keep the previewed state. A `#FF2400` dot at the top marks the clear-canvas position. A black dot at the bottom marks the current drawing. Cancelling the gesture preserves the original state.
- Tap Undo to undo the last edit. The toolbar expands to reveal Undo after the first edit and shrinks to hide it when there are no edits.

## Offline operation

- Show a dismissible floating install banner at the top of the canvas in secure browser tabs. Hide it when Croquis runs as an installed web app. Remember dismissal in the browser.

Publish only `public/` from `main` over HTTPS on GitHub Pages. Cache app assets only. Update the asset list and bump the local cache version in `public/sw.js` when changing cached files. Each published build uses an offline cache keyed to the workflow run ID and attempt.

## Drawing and undo history

- Markers are 18 canvas units wide with 90% opacity. A single stroke has uniform opacity where it crosses itself. Separate strokes can build up ink.
- Start with a blank canvas on reopening. Keep drawings in memory only.
- Clearing the canvas permanently discards the drawing and undo history. Hide Undo after clearing.
- Erase only the portions of strokes touched by the eraser. Undo restores those portions.

## User guide (planned)

- Keep one editable Markdown source per language in `guide/`. Begin with the existing English, French, and Spanish help content.
- Use one sync command to insert the English guide inline under **How to use** in `README.md` and generate localized HTML for the in-app **User guide**. Keep the rest of the README hand-edited. Commit the source and generated files together.
- Keep the guide concise. Share small screenshots and silent gesture demos between the README and app from `public/guide/media/`. Cache the generated HTML and media so the in-app guide works offline.

## Ideas for later (unapproved)

- Accessibility / tooltips
- Shortcut on Jorico

- Dark mode
- Proper export/sharing
- App and icon themes

- Larger screens
- Mouse cursor previews on the canvas: a large circle for the marker, a small circle for the pen, and an outlined circle for the eraser
- File management

- ~~Haptics~~ (no reliable lib)

## References

See [Introducing PencilKit](https://wwdcnotes.com/documentation/wwdcnotes/wwdc19-221-introducing-pencilkit/), [Freeform](https://apps.apple.com/us/app/freeform/id6443742539), [Draft](https://signalvnoise.com/posts/2420-launch-draft-for-ipad), [Mixbox](https://scrtwpns.com/mixbox/) and [haptics](https://haptics.lochie.me/).
