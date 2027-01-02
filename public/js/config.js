// The About icons match their row labels by default.
const aboutIconColor = 'currentColor'

export const config = {
  canvas: {
    // Locate camera animation in milliseconds, capped at 500. Use 0 for an instant fit.
    locateDuration: 200
  },

  // Hex colors shared by the marker and pen tools.
  inks: {
    natural: '#232323',
    accent: '#0117E6'
  },

  // Widths are in canvas units at 100% zoom. Opacity ranges from 0 to 1.
  brushes: {
    marker: { width: 18, opacity: 0.9 },
    pen: { width: 2, opacity: 1 },
    eraser: { width: 26 }
  },

  // Colors and stroke widths for the Lucide icons. Widths use the 24-unit SVG grid.
  icons: {
    settings: { color: '#232323', strokeWidth: 2 },
    undo: { color: '#232323', strokeWidth: 2 },
    close: { color: '#232323', strokeWidth: 2 },
    save: { color: '#fff', strokeWidth: 2 },
    locate: { color: '#232323', strokeWidth: 2 },
    share: { color: aboutIconColor, strokeWidth: 1.5 },
    guide: { color: aboutIconColor, strokeWidth: 1.5 },
    build: { color: aboutIconColor, strokeWidth: 1.5 },
    hand: { color: '#626262', strokeWidth: 2 }
  },

  glass: {
    // Turn off the glass effect to use solid panels.
    enabled: true,

    // Backdrop blur in CSS pixels and saturation as a percentage. 100 is unchanged.
    blurPx: 14,
    saturationPercent: 125,

    // CSS colors with alpha.
    toolbarTint: 'rgb(255 255 255 / 75%)',
    rimColor: '#fff9',

    // CSS box-shadow values. Keep "inset" on the two inner rim shadows.
    rimHighlight: 'inset 0 1px 1px #fffffff0',
    rimShade: 'inset 0 -1px 1px #17233a12',
    ambientShadow: '0 5px 20px #17233a1c',
    contactShadow: '0 1px 4px #17233a12'
  },

  // CSS colors for the pen outline, carousel divider, and timeline clear dot.
  toolbar: {
    penOutlineColor: '#DEDEDE',
    carouselDividerColor: '#DEDEDE',
    clearDotColor: '#FF2400',

    // Animation durations in milliseconds. Bounce and press scale are ratios.
    panelMorphDuration: 280,
    carouselSnapDuration: 120,
    settingsMorphDuration: 400,
    morphBounce: 0.22,
    pressScale: 0.88
  }
}
