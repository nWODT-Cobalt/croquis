# Croquis

A mininal, offline, private sketchpad for your phone.

## Installation

Open Croquis in your browser while connected to the internet.

- **iPhone**: in Safari, tap `Share → Add to Home Screen`, turn on `Open as Web App`, then tap `Add`
- **Android**: in Chrome, open the `⋮` menu, choose `Add to Home screen` and follow the installation prompts.

Launch Croquis from your home screen once while online. After that, you can sketch offline.

## Sketching

- **Switch tools** by tapping the current tool, then tapping a new one. For a shortcut, drag up from the current tool and release over your choice.
- **Move around** with two fingers. Drag to pan or pinch to zoom. Rotate your phone to switch between portrait and landscape.
- **Erase** just the parts you touch. Tap **Undo** to reverse your last stroke or restore what you erased.
- **Start over** by holding **Undo** or dragging up from it.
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