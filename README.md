# Croquis

A mininal, offline, private sketchpad for your phone.

## Installation

Open Croquis in your browser while connected to the internet.

- **iPhone**: in Safari, tap `Share → Add to Home Screen`, turn on `Open as Web App`, then tap `Add`
- **Android**: in Chrome, open the `⋮` menu, choose `Add to Home screen` and follow the installation prompts.

Launch Croquis from your home screen once while online. After that, you can sketch offline.

## Sketching

- **Draw** with a wide, slightly translucent marker or a fine pen in black or blue.
- **Switch tools** by tapping the current tool to expand the toolbar, then tapping your choice. You can also swipe left or right anywhere on the toolbar and release when the brackets frame the tool you want.
- **Move around** with two fingers. Drag to pan or pinch to zoom. Rotate your phone to switch between portrait and landscape.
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
│   ├── icons/              Home Screen icons
│   └── js/
│       ├── app.js          App initialization
│       ├── canvas.js       Rendering and undo history
│       ├── gestures.js     Drawing, panning and zooming
│       ├── toolbar.js      Palette and undo controls
│       └── tools.js        Brushes, colors and tool icons
├── AGENTS.md
├── PRODUCT.md				Product requirements and ideas
└── README.md				This file
```
