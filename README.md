# Croquis

A mininal, offline, private sketchpad for your phone.

## Installation

The browser version shows a dismissible install banner. Tap it to open the install prompt or see manual instructions.

Open [Croquis](https://nwodt-cobalt.github.io/croquis/) on your phone while connected to the internet.

- **iPhone**: in Safari, tap `Share → Add to Home Screen`, turn on `Open as Web App` if offered, then tap `Add`.
- **Android**: in Chrome, open the `⋮` menu, tap `Install and create shortcut` or `Add to Home screen`, then choose `Install`.

Launch Croquis from your home screen once while online. After that, you can sketch offline.

## Sketching

- **Draw** with a wide, slightly translucent marker or a fine pen in black or your chosen accent color.
- **Switch tools** by tapping the current tool to expand the toolbar, then tapping your choice. You can also swipe left or right anywhere on the toolbar to scroll the looping carousel. Release when the tool you want is aligned with the center line.
- **Open the Croquis sheet** with the gear at the end of the tool picker or carousel. Choose an accent for all accent strokes and a paper pattern. Both choices are saved on your device and restored when you reopen Croquis, including offline.
- **Move around** with two fingers. Drag to pan or pinch to zoom. Rotate your phone to switch between portrait and landscape.
- **Locate a drawing** when it goes out of view. Tap the crosshair at the bottom right to fit the whole sketch on screen.
- **Erase** just the parts you touch. Tap **Undo** to reverse your last stroke or restore what you erased.
- **Rewind** by dragging up anywhere on the toolbar. Drag back down to restore edits before releasing. Release at the top of the timeline to clear the canvas.
- **Save a sketch** by taking a screenshot.  Drawings stay in memory on your device. Reloading the app starts a blank canvas.



## Repo structure

```text
croquis/
├── public/                 Web app
│   ├── index.html          Canvas and toolbar
│   ├── manifest.webmanifest
│   ├── sw.js               Offline cache
│   ├── css/
│   │   └── style.css       Layout and appearance
│   ├── icons/              Home Screen icons and Lucide license
│   ├── vendor/             Local Motion bundle and license
│   └── js/
│       ├── app.js          App initialization
│       ├── canvas.js       Rendering and undo history
│       ├── config.js       Ink colors, brush widths and opacity, toolbar colors
│       ├── gestures.js     Drawing, panning and zooming
│       ├── icons.js        Lucide SVG icons
│       ├── install.js      Browser install banner
│       ├── settings.js     Accent and paper choices
│       ├── toolbar.js      Palette and undo controls
│       └── tools.js        Tool definitions and icons
├── AGENTS.md
├── PRODUCT.md				Product requirements and ideas
└── README.md				This file
```

Edit [`public/js/config.js`](public/js/config.js) to tweak inks, brush widths, toolbar styling, Lucide icons, and spring animations. Each group includes a comment with the accepted values. Reload to try changes. Bump the local cache version in `public/sw.js` when cached files change.

GitHub Pages publishes `public/` from `main` using [the Pages workflow](.github/workflows/pages.yml). The workflow stamps the GitHub Actions run number and UTC build date into the footer and gives each deployment attempt its own offline cache. In repository **Settings → Pages**, set the source to **GitHub Actions**.

The `glass` group controls the effect on the toolbar and sheets. Adjust the blur, saturation, toolbar and Settings tints, rim, or shadows. Set `enabled` to `false` for solid panels.

The Settings, Undo, Close, and Locate icons are from Lucide. See the [bundled license](public/icons/LICENSE.lucide.txt).
