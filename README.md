# Croquis

A private, offline sketchpad for quick napkin drawings on a phone. Open it, draw with a finger, and take a screenshot to keep the result. There’s one current canvas, with no files or document picker.

**Status** — Product brief for review. Implementation hasn’t started.

## First version

- Fill the screen with a white dotted canvas. Drag to draw. Pan and zoom with photo-like gestures. Keep the drawing intact when switching between portrait and landscape.
- Aim for the natural feel of [PencilKit](https://developer.apple.com/documentation/pencilkit/drawing-with-pencilkit) or [Excalidraw](https://excalidraw.com/). Offer marker and pen in Natural (`#232323`) and Accent (`#0117E6`), plus an eraser. Start with the Natural marker.
- Float a small rounded toolbar near the lower left. Keep the rest of the canvas clear for drawing and screenshots.
- Support installation on a smartphone and offline use after installation. Keep drawing data on the device. No AI required.

| Control | Tap | Drag upward | Long press |
| --- | --- | --- | --- |
| Current tool | Open the palette and tap a tool | Open the palette, highlight the tool under the finger and select on release. Release over empty space to keep the current tool. | Unspecified |
| Undo | Undo the last edit, including erasing | Show “Clear canvas” at the trigger point. Release then to clear. | Clear the canvas |

Show a small upward chevron above the current tool and above Undo when enabled. Disable Undo when there are no edits to undo.

## Proposed build order

1. **Drawing feel.** Start with static HTML, CSS and JavaScript. Use Pointer Events and Canvas 2D. Store strokes in canvas coordinates so resizing and zooming can redraw them. Try smooth, round strokes first. Verify that adding a second finger to pan or pinch leaves no stray marks.
2. **Editing.** Add the toolbar, five tools and gesture feedback. Replay edits for undo. Check that releasing outside the palette preserves the tool and a short upward drag on Undo cannot clear the canvas.
3. **Offline use.** Add a web app manifest, icons and a service worker to cache the app over HTTPS. Include brief installation and gesture instructions. Verify an offline relaunch from the home screen on a phone.

No backend, framework or build step proposed.

## Decisions to make

- Should reopening restore the last canvas? Proposed default is to keep one sketch in IndexedDB on this device until cleared.
- Should clearing be reversible? Proposed default is one Undo to recover an accidental clear.
- Should the eraser remove parts of strokes or whole strokes? Proposed default is to erase only where the finger passes.

## Ideas for later

Consider a help hint or an inline drawing example, thickness and accent controls, more shortcuts, centering and fit-to-view, palette parallax, highlighter, text, sharing and larger screens. Longer-term ideas include haptics, paper patterns, file management, app and icon themes, and more inks.

Other references include [Introducing PencilKit](https://wwdcnotes.com/documentation/wwdcnotes/wwdc19-221-introducing-pencilkit/), [Freeform](https://apps.apple.com/us/app/freeform/id6443742539), [Draft](https://signalvnoise.com/posts/2420-launch-draft-for-ipad), [Mixbox](https://scrtwpns.com/mixbox/) and [haptics](https://haptics.lochie.me/).
