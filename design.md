# Frameboard design reference

Frameboard is an editing desk for laying out shots. At fit-to-board zoom, the reader should see the acts and sequence; up close, the shot and its timing; in the inspector, the editable details. Keep the chrome quiet enough that a filmmaker’s images carry the color.

![Desktop reference: the Moonward starter board at 1440 × 900](assets/frameboard-canvas.png)

## Palette and type

The color system follows `HIGGSFIELD-COLOR-SYSTEM.md`. The portable implementation is the `:root` block in [frameboard.css](css/frameboard.css). Use its semantic properties in both HTML and SVG. Project-authored act colors and original image pixels are content, not UI tokens.

| Role (`--color-` prefix) | Value | Where it belongs |
| --- | --- | --- |
| `canvas`, `shell`, `surface` | `#000000`, `#0F1113`, `#1C1E21` | Working canvas; header/inspector; raised cards, fields and menus. |
| `text`, `muted-readable`, `muted` | `#FFFFFF`, `#A0A0A0`, `#828282` | Titles and values; secondary text and placeholders; subdued decoration. Use the readable variant for normal text on graphite. |
| `primary`, `on-primary`, `primary-hover`, `primary-tint` | `#D1FE17`, `#1A1A1A`, `#B2D814`, `#D1FE171A` | Lime for creation and emphasis; dark ink on lime; darker lime on interaction; translucent tint for the file selector. |
| `secondary`, `focus` | `#B4CDFF`, `#D1FE17` | Navigation chevrons; keyboard focus. |
| `overlay`, `border`, `control-border` | `#FFFFFF0D`, `#FFFFFF1A`, `#777777` | Subtle hover surface, decorative divider, necessary control boundary. The translucent divider is not an input outline. |
| `success`, `warning`, `error` | `#00E62E`, `#FFEB00`, `#FF6B78` | Saved, pending/caution, failure/destructive actions. Pair color with a label, shape, or symbol. |

Use **Avenir Next → Avenir → Segoe UI → UI/system sans-serif**; no downloaded font is required. The hierarchy uses rounded golden-ratio steps: **11px** metadata → **18px** sections and card titles → **29px** inspector title. Use **14px** between tiers for body text, field values, canvas headings and act names. Compact toolbar controls and labels use 11px. Use regular body weight, 500 for headings, and 600 for wordmark/primary emphasis. The inspector title has 1.12 line height and wraps; the header project name ellipsizes but exposes its full title.

## Shell and responsive behavior

| Region | Desktop construction | Why |
| --- | --- | --- |
| Header | 68px high; 24px horizontal padding. Wordmark, project name and local-save status on the left; File and Export JSON on the right. Color only “BOARD” lime in the wordmark. | Keep file operations separate from editing actions. “Export” distinguishes a portable copy from autosave. |
| Stage | Fluid width beside a 330px inspector; black background with 1px dots every 24px. Fix Storyboard / Add act 16px from top-left; hint bottom-left, zoom controls bottom-right. | Dots orient the user while panning. Screen-space controls stay reachable when acts move offscreen. The grid is functional; avoid decorative gradients and glow. |
| Inspector | Independent scroll, shell background, 1px divider, 24px vertical × 20px horizontal padding. Use 24px before a section, a hairline, 16px top padding, then 8px after its heading. | Group related decisions without boxing every field in another card. |

At **760px and below**, put the inspector beneath the canvas with a top divider. Allow at least 48vh for the stage and cap the scrollable inspector at 46vh. Keep the save label accessible while visually reducing it to the status mark. At **480px**, reduce header padding to 8px and wordmark to 16px. At **360px**, wrap file commands onto their own row and inset the floating toolbar by 8px. The dialog has its own **420px** breakpoint.

## Building the board

Dimensions here are **SVG units before zoom**, not fixed screen pixels. See [canvas.js](js/canvas.js) for placement and transforms.

- **Act frames:** Enclose member bounds with 56 units on the left, 48 right, 74 above and 60 below; use radius 16. Reserve the top band for act name, scene count and runtime. An empty act still has room for one card. Mix the project act color into graphite in sRGB: **14% normally, 20% when active**. Use an `8 6` dashed outline, width 1.5 normally or 2.2 lime when active. A drop target uses a **solid**, 3-unit lime outline. This keeps grouping visible against black and makes destination distinct from selection.
- **Scene cards:** Width 226 for landscape/square or 190 for portrait. Preview height is `(width − 2) × formatHeight / formatWidth`; add 100 for the text area. Use a 12-unit card radius and an 11-unit preview radius. Center-crop artwork to fill the card without tinting it; the inspector instead contains the whole image. Without artwork, cycle neutral surface, primary tint, and overlay by scene number.
- **Card hierarchy:** Scene number and start time sit at `(14, 20)` over the image, in lime with a 2.5-unit black text stroke. Keep the background **transparent**. Only duration gets a shell-colored badge: 24 high, radius 12, width `max(24, measured text width + 8)`, 12 from the right. Below the preview: title, up to two lines of visual description, then shot metadata. A selected card gets a 2.5-unit lime stroke instead of the 1.2-unit subtle border.
- **Action placement:** A lime 28 × 22 `+` pill to a card’s right inserts **after that card**; a neutral 22 × 22 `×` above-left deletes with confirmation. The 88 × 26 **Add scene** pill inside an act’s bottom-right appends **to that act**. Keep these distinct from the fixed Add act control. Connect cards by scene number with thin dashed directional curves.
- **Movement:** Dragging an act moves its cards together; dragging a card can change its act. Canvas pan/zoom changes the viewport, not project positions. Zoom buttons scale by 1.25 and 0.8; manual zoom spans 0.18–2.5. Fit centers the act bounds with breathing room.

## Inspector, menus and feedback

- **Inspector order:** Project overview → Project settings → Acts → totals and backup guidance. Selecting a scene switches to title → Sequence & timing → Picture (including image reference) → Sound & notes → Delete scene. Pair short related fields in two columns with a 12px gap. Labels sit 8px above their fields. Inputs have an 8px radius; textareas can grow vertically.
- **Button hierarchy:** Keep reorder arrows together and neutral. Give enabled Delete actions error-colored text and extra separation. Expandable act rows reveal scene links with a trailing secondary chevron. Standard buttons use 8px × 12px padding and an 8px radius. The upload selector uses a lime tint, lime text, and a 12px gap before the filename.
- **File menu:** Anchor the 184px-wide menu to the right edge of File, 8px below it. Group Open JSON and Load example here; keep Export JSON visible. Arrow keys navigate, Escape returns focus, and clicking outside dismisses.
- **Replacement dialog:** Use a graphite surface, 10px radius, 24px padding, width `min(480px, 100vw − 32px)`, and an 85% black backdrop. Place the warning mark above the title. Leave 24px between explanation and actions, and 8px between buttons. Cancel receives initial focus; separate it from Replace and the lime **Export & continue** action. At ≤420px, use two columns and give Export & continue the full second row.
- **Save feedback:** Show a green dot for saved, a yellow square for saving, and an error-colored `!` on failure. Keep visible text on desktop and assistive announcements for meaningful outcomes; do not announce every keystroke. Disabled controls remain recognizable at 45% opacity and are natively disabled.
- **Focus and motion:** Use a 2px lime focus ring offset by 2px. Support Enter/Space on SVG actions. Use 140ms transitions on button colors, not geometry; canvas fit/zoom normally takes 300ms. Honor reduced motion by applying canvas transforms directly and suppressing CSS animation. Target 4.5:1 for normal text and 3:1 for necessary boundaries, including on composited hover surfaces.

## Identity and reproduction check

The [icon master](assets/frameboard.svg) is a 64-unit graphite tile with a lime storyboard frame and two dividers. Keep the silhouette readable at 16px; use the linked 192px PNG and 180px touch icon for raster consumers.

To compare a replica, open the embedded Moonward board on fresh storage at **1440 × 900**, fit the canvas, and compare with the reference above. Then select a card, expand an act’s scene list, drag over another act, and open the replacement dialog. At **320px**, check header wrapping, inspector scrolling, modal action order, and keyboard focus. Test both bright artwork and a longer duration: the scene label must stay readable without covering the shot, and the duration must expand rather than clip. For behavioral acceptance checks, see [Contributing](CONTRIBUTING.md).
