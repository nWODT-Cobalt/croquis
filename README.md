# Croquis

A minimal sketchpad for smartphone. Offline, private and lightweight.

## How to use

Open [nwodt-cobalt.github.io/croquis/](https://nwodt-cobalt.github.io/croquis/) on your phone.
Drag on the canvas to start sketching, tap the black circle to change tools.

Croquis follows your browser’s language preferences. English, French, and Spanish are available offline.

**Offline access**

Install the app to your phone for ulterior, offline access:

- **iPhone**: in Safari, tap `Share → Add to Home Screen`, turn on `Open as Web App` if offered, then tap `Add`.
- **Android**: in Chrome, open the `⋮` menu, tap `Install and create shortcut` or `Add to Home screen`, then choose `Install`.

Launch Croquis from your home screen once while online. After that, you can sketch offline.

**Tips**

- Use the screenshot feature of your phone to save a sketch
- Swipe horizontally on the toolbar and release to snap the nearest tool into the selection ring
- Swipe up on the toolbar to rewind sketch history. Release at the red dot to clear the sketch.
- Open the gear menu to change the accent color, paper pattern, or handedness. Tap a preference row to see its choices. On supported browsers, a compact visual menu opens above the current value with larger previews.

## How to build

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
│       ├── i18n.js         Language selection and formatting
│       ├── icons.js        Lucide SVG icons
│       ├── install.js      Browser install banner
│       ├── locales/        English, French, and Spanish messages
│       ├── settings.js     Drawing preferences and app sharing
│       ├── toolbar.js      Palette and undo controls
│       └── tools.js        Tool definitions and icons
├── AGENTS.md
├── PRODUCT.md              Product requirements and ideas
└── README.md               This file
```

Of note:

- [`public/js/config.js`](public/js/config.js) exposes visual properties like inks, brush widths, toolbar styling, icons, animations parameters etc for design fine-tuning
- The app is published from `public/` to GitHub Pages through a [GitHub workflow](.github/workflows/pages.yml) after each push
