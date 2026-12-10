# Frameboard — Storyboard Canvas

A portable, JSON-powered visual storyboard planner for video projects. Open `index.html` in a modern browser to arrange scenes, add image references, and edit shot, timing, visual, audio, and production notes.

## Use it

- Open `index.html` and choose **File → Open JSON**, or start from the bundled Moonward example.
- Organize scenes into acts; labeled canvas frames grow around each act’s scenes.
- Set the project format to size scene preview frames, including `16:9` landscape and `9:16` portrait.
- Drag cards to arrange them; use the inspector to edit details and image references.
- Use the fixed canvas **＋ Add act** control to create an act. Use per-act **+ Add scene** to append, or a node’s **＋** to insert after that scene.
- Changes autosave in this browser; use **Export JSON** to download a portable backup.
- Host it as a static site on Vercel or Cloudflare Pages without a database for single-browser use. Local saves stay in that browser and site origin.

See [`USER-GUIDE.md`](USER-GUIDE.md) for the schema, image portability, and agent handoff workflow.

## OpenCode skill

The project skill is in [`.opencode/skills/storyboard-canvas/SKILL.md`](.opencode/skills/storyboard-canvas/SKILL.md). OpenCode can discover it when working in this repository. To install it globally, copy that skill directory to `~/.config/opencode/skills/storyboard-canvas/`.

## Requirements

No build step or server is required. D3.js is loaded from jsDelivr, so the page needs an internet connection. Uploaded images are embedded in project JSON; external image URLs remain external.
