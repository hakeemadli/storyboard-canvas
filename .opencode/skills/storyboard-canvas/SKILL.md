---
name: Storyboard Canvas
description: Create and update portable video storyboard projects in Frameboard JSON while preserving scene IDs, timing, layout, and image references.
---

# Storyboard Canvas project workflow

Use this skill when the user asks to create, revise, or review a Frameboard storyboard project.

For changes to the editor itself, start with the repository's `CONTRIBUTING.md` and `docs/ARCHITECTURE.md`. For a storyboard-only handoff, the deliverable is the exported JSON, not the editor source folder.

## Before editing

1. If the Frameboard project includes `USER-GUIDE.md`, read it; then inspect the target project JSON.
2. Confirm the JSON uses `schemaVersion: 1`, a `project` object, and a `scenes` array.
3. Preserve every existing scene `id`. Do not rename IDs when revising scene content.
4. Keep scene numbers unique and sequential unless the user explicitly requests otherwise.
5. Preserve existing `position` values so the user's canvas layout is not lost.
6. Preserve each scene’s `actId` and the project’s `acts` unless the user asks to regroup or rename acts.
7. Preserve `image.src`, `image.alt`, and `image.caption` unless asked to change an image reference.
8. Preserve `project.format` unless the user requests a format change. The canvas derives scene-node preview dimensions from this value (for example, `16:9` landscape or `9:16` portrait); do not hard-code card dimensions in scenes.

## Editing rules

- Return or write valid JSON only; use double-quoted keys and strings, and no trailing commas.
- Keep scene-specific details in the matching fields: `durationSec`, `shot`, `visual`, `audio`, and `notes`.
- Use concise, filmable descriptions. Do not silently invent dialogue, runtime, or production requirements.
- Acts are flat groups identified by stable `acts[].id`; scenes point to them through `actId`. Preserve act IDs and membership unless asked to change them.
- Act headers have clear space above their first scene; dragging an act header or frame border moves all its member scenes together.
- Drag a scene card into another act frame to change its `actId`; the frame’s bottom-right **+ Add scene** button creates a new scene in that act.
- Clicking an act frame makes it the target for newly added scenes and expands its scene list in the project overview. Selecting a scene in that list opens its editor. Move individual scenes with the inspector’s `Act / group` selector.
- For a new scene, create a unique stable `id`, a sequential `number`, a valid `actId`, and a reasonable `position` that does not overlap existing cards.
- For a new act, create a unique ID and display title, append it to `acts`, and assign scenes to it only when requested. Keep at least one act; the app only permits deleting empty acts.
- Reordering acts changes global scene numbers to follow act order while preserving scene IDs and canvas positions.
- When using the canvas, preserve the node-action semantics: the lime pill-shaped `+` sits to the right and inserts a scene after that node; the error-marked rounded-square `×` sits above-left and deletes after confirmation. Inserting renumbers later scenes and shifts overlapping nodes. Both controls support Enter/Space. Use the fixed canvas **＋ Add act** action to create an act and its bottom-right **+ Add scene** control to append within that act. Edits autosave in the current browser; use **Export JSON** to download a portable backup.
- For an image reference, use:

  ```json
  "image": {
    "src": "https://example.com/reference.jpg",
    "alt": "Short visual description.",
    "caption": "Why this image is relevant."
  }
  ```

- Keep embedded `data:` image URIs byte-for-byte unchanged unless the user explicitly asks to replace them. They make projects portable but can make JSON large.
- On format changes, update `project.format`; the app recalculates `canvas.cardWidth`, `canvas.cardHeight`, and `canvas.previewRatio` when loaded. Preserve node positions unless rearrangement is requested.
- Act frames are auto-sized from member scene positions; preserve positions when editing membership so the visual group layout remains intentional. Empty acts use `acts[].position`.
- Prefer describing or referencing user-provided images over inventing image URLs. Never claim a URL was checked unless it was actually verified.
- If the user asks for a visual reference but provides no image, ask whether they want to provide one or use an external URL; do not replace an existing reference without permission.

## Validation and handoff

1. Validate the final JSON parses and that scene IDs are unique.
2. Summarize what changed and any assumptions. Mention external image URLs need network access; embedded image data travels with the JSON.
3. Keep the JSON project portable. Do not add a server, database, or build dependency for routine storyboard edits.
