export const config = {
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
    close: { color: '#232323', strokeWidth: 2 }
  },

  // CSS colors for the pen outline, carousel divider, and timeline clear dot.
  toolbar: {
    penOutlineColor: '#DEDEDE',
    carouselDividerColor: '#DEDEDE',
    clearDotColor: '#FF2400',

    // White tint opacity for the translucent toolbar and the Settings sheet, from 0 to 1.
    glassOpacity: 0.62,
    settingsGlassOpacity: 0.9,

    // Spring durations in milliseconds. Bounce and press scale are ratios.
    panelMorphDuration: 280,
    settingsMorphDuration: 400,
    morphBounce: 0.22,
    pressScale: 0.88
  }
}
