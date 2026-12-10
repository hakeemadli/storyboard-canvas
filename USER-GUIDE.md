# Frameboard — storyboard canvas

Frameboard is a lightweight storyboard canvas for video projects. The project is ordinary, readable JSON, so it can move between folders, computers, and agent sessions without a database or account.

![Frameboard storyboard canvas showing act frames, grouped scene nodes, an image reference, and the project inspector](assets/frameboard-canvas.png)

*The Moonward board has two tinted act frames. Each scene shows its duration over the preview; **＋** inserts after that scene and **×** deletes it after confirmation.*

## Start

1. Open `index.html` in a modern browser while online (D3.js is loaded from jsDelivr).
2. The Moonward example opens on first use; a project saved in this browser is restored on later visits.
3. To work on a separate project, choose **File → Open JSON** and select its project file.
4. Edits save automatically in this browser. Use **Export JSON** to download a portable backup or pass the project to another person.

You can also open `example-project.json` directly through **File → Open JSON**. No build step or server is required.

The **Saved on this device** indicator means the current project is stored in this browser’s local storage. Static hosting on Vercel or Cloudflare Pages does not require a database for this single-device workflow. Local saves are limited to the same browser and site address; clearing browser data, using private browsing, or switching devices can remove or hide them. Large embedded images can exceed browser storage limits, so keep an **Export JSON** backup for important work.

## Canvas controls

- Drag a scene card to arrange it; its position is saved in project JSON.
- Drag empty canvas space to pan, scroll to zoom, or use the bottom-right controls.
- Use the fixed **＋ Add act** canvas control to create an act, even after panning or zooming.
- Select a card to edit its title, order, duration, shot type, visuals, audio, and notes.
- The lime **＋** to the right of a card inserts after that scene. The **×** above-left deletes it after confirmation. Inserting renumbers later scenes and shifts overlapping cards to make room.
- Both node actions are keyboard accessible: focus the control and press **Enter** or **Space**.
- Act headers have a dedicated gap above their first scene, and frames have extra side padding. Drag a frame header or border to move the act and all its scenes together.
- Click an act frame to make it the target for new scenes and expand its scene list in the project overview. Choose a scene in that list to open its editor.
- Drag a scene card into another act frame to reassign it. Use the **+ Add scene** button at an act frame’s bottom-right corner to append a scene to that act. The between-card **＋** still inserts after its specific scene.
- Rename or reorder acts in the project overview; each frame automatically encloses its member scenes and displays the act runtime. Reordering acts updates global scene numbering by act while preserving scene IDs and canvas positions.
- Select a scene and change **Act / group** in the inspector to move it between acts. New scenes are added to the currently selected act; scenes inserted with a node’s **＋** stay in that node’s act.
- Only empty acts can be deleted. Move all scenes to another act first; scene IDs and global scene order are preserved when changing membership.
- Add a scene image reference by entering an image URL or uploading an image. The reference appears on the scene card.
- Uploaded images are embedded as data URIs in the project JSON (maximum 4 MB per image). URLs stay as URLs and require network access when viewed.
- Add useful alt text and a caption so agents understand why the image is included.
- The inspector also includes a **Delete scene** action for the selected scene.
- Select the project background (or close the scene editor) to edit project metadata.
- Scene connectors follow scene number order. Scene start times and total runtime are calculated from durations.
- Project **Format** controls the preview frame and scene-node size. `16:9` creates landscape preview frames; `9:16` creates portrait frames. Other ratio formats such as `1:1` and `4:3` are sized to that ratio too. Images are center-cropped to fill the frame, and node decorations resize with the frame; changing format preserves scene positions, and **Fit canvas** reframes the board.
- **Export JSON** downloads the current version; edits are not written back to the source file automatically.
- **File** groups **Open JSON** and **Load example**. Replacing the current project asks whether to export a backup first, replace without exporting, or cancel.

## Project JSON, version 1

The minimum useful project has a `project` object and a `scenes` array:

```json
{
  "schemaVersion": 1,
  "project": {
    "id": "my-film",
    "title": "My film",
    "format": "16:9",
    "frameRate": 24,
    "description": "A short description."
  },
  "canvas": {
    "cardWidth": 226,
    "cardHeight": 226,
    "gap": 66,
    "previewRatio": "16:9"
  },
  "acts": [
    { "id": "act-01", "title": "Act 1", "order": 1, "color": "#c6f36b" }
  ],
  "scenes": [
    {
      "id": "scene-01",
      "number": 1,
      "actId": "act-01",
      "title": "Opening image",
      "durationSec": 4,
      "shot": "Wide establishing shot",
      "visual": "What the audience sees.",
      "image": {
        "src": "data:image/png;base64,...",
        "alt": "A visual description for accessibility and agents.",
        "caption": "Optional context about the reference."
      },
      "audio": "What the audience hears.",
      "notes": "Direction or production constraints.",
      "position": { "x": 80, "y": 90 }
    }
  ]
}
```

### Fields

- `schemaVersion`: currently `1`.
- `project`: project identity and delivery metadata. `id` is used to name downloaded files.
- `canvas`: card sizing metadata, included for portability. `previewRatio` follows the project format; card dimensions are updated by the app to match the selected frame ratio.
- `acts`: a flat list of groups with unique `id`, display `title`, visual `order`, optional hex `color`, and a `position` used while an act is empty. Frames with scenes are sized automatically around their cards.
- `scenes`: an ordered list; `number` determines sequence and connector order.
- Scene `actId`: references an act ID. If missing or unknown, the app assigns the scene to the first act. Projects without an `acts` array load into a default “Act 1.”
- Scene `id`: unique, stable identifier. Keep it unchanged when revising a scene.
- `durationSec`: planned screen duration in seconds; decimals are allowed.
- `shot`, `visual`, `audio`, `notes`: plain text, with no special markup required.
- `image` (optional): `src` is an image URL or an embedded `data:` URI; `alt` describes the image; `caption` explains its intent. For uploaded images the app embeds bytes into JSON, making that one file portable across sessions.
- `position`: card location in canvas coordinates. If omitted, the app lays cards out in a row; set positions explicitly to choose a custom layout.

When changing `project.format` in JSON, the app recalculates node and preview dimensions when the file is loaded. Keep the existing positions unless you intend to rearrange the storyboard. Act frames are derived from member-scene positions; only empty acts use the saved `position`.

The app fills in missing common fields when loading a project and rejects missing `project`/`scenes` or duplicate scene IDs. Keep JSON valid (double-quoted keys and strings, no trailing commas).

## Working with an agent

Give the agent this guide and the exported project JSON. Include the editor folder if it needs to review the result visually. Ask it to preserve the schema and stable scene IDs. For example:

> Update `scene-03` to be a 5-second close-up. Keep the project schema, scene IDs, and act membership. Preserve image references unless I ask you to replace them. Return the complete valid JSON file.

Open the returned file with **File → Open JSON**, review it on the canvas, and use **Export JSON** after any visual rearranging or in-app edits.

## Portability notes

- Each project JSON is independent; multiple agents or sessions can work on separate copies.
- To share uploaded image references, use the embedded `data:` URI form; remote URLs can change or stop working.
- The bundled project skill lives at `.opencode/skills/storyboard-canvas/SKILL.md`. Push that folder with this project to GitHub. OpenCode discovers it when an agent works in this repository. To make the skill available in every project on this machine, copy `.opencode/skills/storyboard-canvas/` to `~/.config/opencode/skills/storyboard-canvas/` (create the parent directory if needed).
- Copy `index.html` together with `js/`, `css/`, and `assets/`. The starter board is embedded so opening the editor directly does not require fetching a local JSON file.
- D3 is loaded from a CDN. The distributed editor requires connectivity to load that dependency; a browser cache is not an offline guarantee.
- Local autosave does not overwrite the file you opened. Use **Export JSON** before moving the editor, switching browsers, or clearing browser data.

For development setup and regression checks, see [Contributing](CONTRIBUTING.md).
