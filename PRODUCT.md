# Croquis product requirements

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

The clear gesture triggers after an 850 ms hold or a 64 CSS pixel upward drag. For a drag, clear only on release while “Clear canvas” is visible.

## Offline operation

Serve only `public/` over HTTPS. Cache app assets only. Update the asset list and bump the cache version in `public/sw.js` when changing cached files.

## Drawing and undo history

- Start with a blank canvas on reopening. Keep drawings in memory only.
- Clearing the canvas permanently discards the drawing and undo history. Disable Undo immediately after clearing.
- Erase only the portions of strokes touched by the eraser. Undo restores those portions.

## Ideas for later (unapproved)

Consider a help hint or an inline drawing example, thickness and accent controls, more shortcuts, centering and fit-to-view, palette parallax, highlighter, text, sharing and larger screens. Longer-term ideas include haptics, paper patterns, file management, app and icon themes, and more inks.

## References

See [Introducing PencilKit](https://wwdcnotes.com/documentation/wwdcnotes/wwdc19-221-introducing-pencilkit/), [Freeform](https://apps.apple.com/us/app/freeform/id6443742539), [Draft](https://signalvnoise.com/posts/2420-launch-draft-for-ipad), [Mixbox](https://scrtwpns.com/mixbox/) and [haptics](https://haptics.lochie.me/).
