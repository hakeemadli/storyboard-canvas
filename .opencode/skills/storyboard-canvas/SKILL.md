---
name: Storyboard Canvas
description: Create and update portable video storyboard projects in Frameboard JSON while preserving scene IDs, timing, layout, and image references.
---

# Storyboard Canvas project workflow

Use this skill when the user asks to create, revise, or review a Frameboard storyboard project.

## Before editing

1. If the Frameboard project includes `USER-GUIDE.md`, read it; then inspect the target project JSON.
2. Confirm the JSON uses `schemaVersion: 1`, a `project` object, and a `scenes` array.
3. Preserve every existing scene `id`. Do not rename IDs when revising scene content.
4. Keep scene numbers unique and sequential unless the user explicitly requests otherwise.
5. Preserve existing `position` values so the user's canvas layout is not lost.
6. Preserve `image.src`, `image.alt`, and `image.caption` unless asked to change an image reference.
7. Preserve `project.format` unless the user requests a format change. The canvas derives scene-node preview dimensions from this value (for example, `16:9` landscape or `9:16` portrait); do not hard-code card dimensions in scenes.

## Editing rules

- Return or write valid JSON only; use double-quoted keys and strings, and no trailing commas.
- Keep scene-specific details in the matching fields: `durationSec`, `shot`, `visual`, `audio`, and `notes`.
- Use concise, filmable descriptions. Do not silently invent dialogue, runtime, or production requirements.
- For a new scene, create a unique stable `id`, a sequential `number`, and a reasonable `position` that does not overlap existing cards.
- When using the canvas, preserve the node-action semantics: the lime pill-shaped `+` sits to the right and inserts a scene after that node; the rose rounded-square `×` sits above-left and deletes after confirmation. Inserting renumbers later scenes and shifts overlapping nodes. Both controls support Enter/Space. Update project JSON with **Save JSON** to retain canvas edits.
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
- Prefer describing or referencing user-provided images over inventing image URLs. Never claim a URL was checked unless it was actually verified.
- If the user asks for a visual reference but provides no image, ask whether they want to provide one or use an external URL; do not replace an existing reference without permission.

## Validation and handoff

1. Validate the final JSON parses and that scene IDs are unique.
2. Summarize what changed and any assumptions. Mention external image URLs need network access; embedded image data travels with the JSON.
3. Keep the JSON project portable. Do not add a server, database, or build dependency for routine storyboard edits.
