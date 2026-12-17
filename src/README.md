# RaqUIa source code

The app's JavaScript lives here, one file per topic. `npm run build` (or `node tools/build.js`)
joins them, in name order, into `js/app.js`, which is what `index.html` loads. **Never edit
`js/app.js` by hand** – it is overwritten on every build.

- `npm run watch` rebuilds automatically every time you save a file in `src/`.
- `npm start` and `npm run dist` build first on their own.

## How the files fit together

All files end up inside one function, so they share one scope: a function declared in any file
can be called from any other, with no imports. Two rules keep this working:

1. **Order matters only for code that runs immediately** (not inside a function): creating the
   canvas, patching Fabric, reading the settings. Such code must come before the files that
   use it. Functions can be used from anywhere.
2. **Names are shared across files**, so pick clear, specific names (`setLineEnds`, not `set`).

Files are numbered in steps of 10 so a new file can go between two others (for example
`085-lines.js` between `080-elements.js` and `090-editing.js`).

## Map

| File | What it does |
|---|---|
| `000-core.js` | Constants, default settings, palettes, fonts, shared state (page size, zoom, history…) |
| `010-fabric-setup.js` | Fabric.js setup, selection handles per theme, the canvas |
| `020-settings.js` | Loading and saving the settings, applying the theme |
| `030-helpers.js` | Small helpers: DOM shortcuts, colors, status bar, toasts, reading files |
| `040-zoom-page.js` | Zoom (wheel zooms where the mouse points), fit to screen, page size |
| `050-page-presets.js` | The page sizes (Instagram, A4, posters…) and their picker |
| `060-history.js` | Undo / redo, autosave, loading a design |
| `070-modes.js` | Select / draw mode |
| `080-elements.js` | Adding texts, shapes, lines, images (`adders`) |
| `085-lines.js` | Editable lines and curves (end handles, bend handle, arrows), dashed / dotted borders |
| `090-editing.js` | `changed()` and what can be filled or stroked |
| `100-fill.js` | Solid / gradient fill, color transparency |
| `110-image-fill.js` | A picture inside a shape or inside letters |
| `120-swatches.js` | My colors, palettes, document and recent colors |
| `130-appearance.js` | Border, shadow, image filters, "Outline only" |
| `135-rich-text.js` | Formatted text: per-letter styles, text styles, paragraphs, bullets, case, highlight, fonts |
| `137-system-fonts.js` | Lists the fonts installed on the computer for the font picker and the "App font" setting |
| `140-commands.js` | Align, arrange, delete, copy / paste, group, flip, lock, arrow-key nudge |
| `150-blend-with-back.js` | "Blend with back": letters show what is behind the layer under them |
| `160-geometry.js` | The X / Y / W / H / angle fields |
| `170-guides.js` | Smart guides, snapping, grid |
| `180-context-menu.js` | Right-click menu |
| `190-collapsible.js` | Folding panel sections |
| `200-panel.js` | Filling the right panel from the selection (`updatePanel`) |
| `210-layers.js` | Layers list |
| `220-files.js` | New design, save / open project files |
| `230-launcher.js` | Welcome and "what do you want to create?" screens |
| `240-wiring.js` | Connects buttons and inputs to the functions, canvas events, wheel zoom and panning |
| `245-keyboard.js` | Keyboard shortcuts (`onKey`) and the Help window |
| `250-export.js` | Export window and image / SVG export |
| `255-settings-window.js` | Settings window (themes, autosave, snapping…) |
| `260-start.js` | Starts the app |

## Common changes

- **A new kind of element:** add a function to `adders` in `080-elements.js`, a button with
  `data-add="yourName"` in `index.html`, and (optionally) a shortcut in `onKey` (`245-keyboard.js`).
- **A new panel control:** add the HTML in `index.html`, read it back in `updatePanel`
  (`200-panel.js`) and connect it in `wire()` (`240-wiring.js`) or in the topic's own `wire…` function.
- **A new property saved with elements:** add its name to `PROPS` in `000-core.js`.
- **A new page size:** add a line to `PRESETS` in `050-page-presets.js`.
- **Colors and looks of the interface:** `css/` (one file per theme; `components.css` for shared parts).
