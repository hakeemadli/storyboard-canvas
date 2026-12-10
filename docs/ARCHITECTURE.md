# Architecture

Frameboard is a static browser application. D3 v7 owns the SVG selections, dragging, and zoom transform; the inspector uses native form controls. There is no backend, bundler, or generated runtime. Local scripts are classic scripts, loaded at the end of `index.html` so direct `file://` launches do not depend on module imports or a JSON fetch.

## Where to make a change

| File | Responsibility |
| --- | --- |
| `index.html` | Page landmarks, SVG layers, replacement dialog, embedded startup example, ordered script tags, icon links. |
| `css/frameboard.css` | Semantic color tokens, typography, canvas and inspector states, responsive layout, reduced motion. |
| `js/state.js` | `board.data` is the active project. Selection, expanded act, and calculated card dimensions are runtime state, not separate copies of the document. |
| `js/project.js` | `cleanProject` clones and normalizes imports; validates unique IDs and image sources. Provides timing helpers and default act colors. |
| `js/commands.js` | Scene and act creation, insertion, deletion, selection, and act reordering. |
| `js/canvas.js` | Card joins keyed by scene ID, act bounds, sequence links, drag hit-testing, zoom, and the full render pass. |
| `js/inspector.js` | Project overview, act rows, scene editor, field bindings, upload handling, and HTML escaping. |
| `js/files.js` | JSON download/load and debounced browser storage, including status and failure handling. |
| `js/toolbar.js` | File menu, replacement confirmation, focus return, file picker and header commands. |
| `js/app.js` | Runs last: restores or initializes the project, binds controls once, renders, then fits the viewport. |

Each feature script keeps private helpers in a closure and exposes a named object of callable operations. Renderers and event handlers read the same `board` object. The toolbar and canvas bind their persistent controls once; the inspector binds its new controls whenever its HTML is replaced. Avoid binding persistent listeners inside `render`.

## Follow an edit: append to an act

1. The act frame’s **Add scene** handler passes the clicked act ID to `commandsModule.addSceneToAct`.
2. For a populated act, the command finds its last numbered member and inserts after it. For an empty act, the new scene starts at the act’s stored position. Selection moves to the new scene.
3. `canvasModule.render` updates derived dimensions, frame bounds, links, cards and the inspector. Frame bounds come from member positions; dragging changes canvas coordinates, not the zoom transform stored on the viewport.
4. `filesModule.scheduleLocalSave` replaces the pending timer. After 250 ms it serializes the current `board.data` to `frameboard:autosave:v1`. Direct project-field edits can schedule a save without redrawing the canvas. Export serializes current memory immediately.

## Compatibility and assets

Treat IDs as identity and numbers as sequence. Route imports through `cleanProject` before replacing the active board. Keep schema and legacy defaults compatible with the [v1 field reference](../USER-GUIDE.md#project-json-version-1). Remote image URLs are references; embedded image data travels with the file. Escape imported strings interpolated into inspector HTML.

The embedded `#example-data` supports direct launch; `example-project.json` is the importable sample. They tell the same six-scene story but contain slightly different card positions. When editing shared story content, review both; preserve their layouts unless the change calls for rearrangement.

`assets/frameboard.svg` is the icon master; the 192px PNG is a raster app icon and the 180px PNG is the touch icon. Icons do not provide offline caching or installability.
