# Croquis product requirements

## First version

- Fill the screen with a white dotted canvas. Drag to draw. Pan and zoom with photo-like gestures. Keep the drawing intact when switching between portrait and landscape.
- Aim for the natural feel of [PencilKit](https://developer.apple.com/documentation/pencilkit/drawing-with-pencilkit) or [Excalidraw](https://excalidraw.com/). Offer marker and pen in Natural (`#232323`) and Accent (`#0117E6`), plus an eraser. Start with the Natural marker.
- Float a small rounded toolbar near the lower left by default. Keep the rest of the canvas clear for drawing and screenshots.
- Animate a separate glass Locate control in at the opposite bottom corner when panning or zooming leaves the drawing entirely out of view. Align it with the bottom of the main toolbar. Tap it to ease the pan and zoom into a view of the full sketch above the toolbar in at most 500 ms. Use an instant fit with reduced motion. Locate leaves drawing history intact.
- Support installation on a smartphone and offline use after installation. Keep drawing data on the device. No AI required.
- Use the first supported browser language, matching regional variants to English or French and falling back to English. Both languages cover the interface, accessibility labels, install help, and user guide offline. Browser language changes update the interface in place and preserve drawing history.

## Toolbar

- Use translucent CSS glass for the floating toolbar, tool picker, and carousel. Give Settings a more opaque tint. Use solid white if backdrop filtering is unavailable or reduced transparency is enabled.
- Animate toolbar presses and panel transitions with Motion. Keep the History panel and Settings sheet visible as they ease back into the toolbar. Skip these animations when reduced motion is enabled.

- Show markers as colored discs, pens as colored dots in white discs with a `#DEDEDE` outline, and the eraser as an eraser icon.
- Tap the current tool to expand the toolbar horizontally. Tap a tool to select it and collapse the toolbar.
- Swipe horizontally anywhere on the toolbar to expand it to about twice its usual height. Scroll a compact looping carousel above the thumb, with a 1px grey divider inset 12px from the top and bottom on either side of Settings, the last item. Start with the current tool centered. Select the item aligned with the fixed black center line on release, then ease the carousel back into the toolbar. Leave 5px between the tool preview and each of the two 8px line segments.
- Open the Croquis sheet from the gear in the tool picker or carousel. The toolbar morphs into a sheet that fits its content, with matching left and right margins and the toolbar’s bottom offset. The close button stays visible and the content scrolls when the available height is too short.
- Allow native browser zoom in the Croquis sheet. Keep custom touch gestures scoped to the drawing canvas and toolbar.
- The Croquis sheet aligns its title with the section headings and vertically centers it alongside its close control. About and Preferences use light grey cards (`#F4F5F5`). About lists User guide, Share app, and GitHub in that order, each preceded by a 16.8 px icon in configurable grey. Share app opens the device’s share sheet with the published Croquis URL, or copies the URL if native sharing is unavailable. The GitHub row links to the repository. Published builds show the GitHub Actions run number and UTC build date in grey at the end of the GitHub row.
- User guide opens an offline guide within the same sheet. It explains drawing and erasing, switching tools, panning and zooming, and undoing or rewinding. Back returns to the Croquis sheet.
- Preferences groups Accent color, Paper pattern, and Handedness. The three labels share a column sized to the longest label, with a 12–48 px gap before their controls depending on screen width. Each row has 8 px of vertical padding and keeps its choices on one line. The rounded previews divide the available width equally, with up to 10 px between choices. Accent choices are blue (`#0117E6`), red (`#FF2400`), orange (`#FF8200`), lime (`#E3FC01`), and green (`#00EA81`). The current accent applies to all accent marker and pen strokes, including existing strokes and strokes shown while rewinding. Paper samples offer dot grid, horizontal lines, square grid, and plain white. Blue and dot grid are the defaults.
- Handedness uses left- and right-hand icons and defaults to right-handed. Left-handed mode mirrors the toolbar, tool picker, carousel, and history panel, and moves Locate to the opposite corner. All three preferences are saved locally and restored on reload and reopening, including offline.
- Swipe vertically anywhere on the toolbar to morph it into a history panel the same width as the toolbar when edits exist. The timeline takes up at most half the visible viewport height. A black dash tracks the preview position. Drag up to preview earlier states and back down to restore edits before release. Release to keep the previewed state. The top has a `#FF2400` “Clear canvas” dot. The bottom has a black dot and reads “Go back to current” with the edit count. Cancelling the gesture preserves the original state.
- Tap Undo to undo the last edit. The toolbar expands to reveal Undo after the first edit and shrinks to hide it when there are no edits.

## Offline operation

- Show a dismissible floating install banner at the top of the canvas in secure browser tabs. Hide it when Croquis runs as an installed web app. Remember dismissal in the browser.

Publish only `public/` from `main` over HTTPS on GitHub Pages. Cache app assets only. Update the asset list and bump the local cache version in `public/sw.js` when changing cached files. Each published build uses an offline cache keyed to the workflow run ID and attempt.

## Drawing and undo history

- Markers are 18 canvas units wide with 90% opacity. A single stroke has uniform opacity where it crosses itself. Separate strokes can build up ink.
- Start with a blank canvas on reopening. Keep drawings in memory only.
- Clearing the canvas permanently discards the drawing and undo history. Hide Undo after clearing.
- Erase only the portions of strokes touched by the eraser. Undo restores those portions.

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
