# Contributing to Frameboard

Open `index.html` directly for the portable workflow. For the hosted workflow, run `python3 -m http.server 8000` from the repository root and open `http://localhost:8000/`. No dependency install or build is required. Both entry points load D3 from jsDelivr. Use a fresh browser profile for destructive checks so you do not replace a working board.

Use the [PRD](docs/PRD.md) to check scope and the [architecture map](docs/ARCHITECTURE.md) to locate the owner of a change. Keep paths relative so the app also works below a hosting subdirectory. Keep UI colors in the CSS tokens; project-supplied artwork and act colors are data.

## Before submitting

From the root, on a machine with Node, Python, and Git:

```sh
for file in js/*.js; do node --check "$file" || exit 1; done
python3 -m json.tool example-project.json > /dev/null
git diff --check
```

There is no checked-in browser test runner. Use this acceptance pass on the UI you changed:

1. **Entry points:** open both the local file and the served page. Expect two act frames and six scenes on fresh storage. Check the console for errors and the Network panel for missing scripts, styles, or icons.
2. **Ordering:** insert after the second scene, then append to the other act. Verify numbering, act membership, and links. Reorder the acts; export and confirm the original IDs remain.
3. **Canvas:** drag a frame and verify all members move. Drag one card to another act, switch between `16:9` and `9:16`, then fit. Check the inspector and card agree.
4. **Persistence:** change a title to a distinctive value. Wait for **Saved on this device**, reload, and check it returns. Upload a small image, export, and reopen the file. Check title, positions, timing, and image. If storage is unavailable the app must report the failure and still allow export.
5. **Replacement and compatibility:** cancel **Load example** and verify the draft remains. Import a copy of the sample without `acts` or scene `actId` fields: it should open with one default act. Try duplicate scene IDs: the import should report an error and leave the current project intact.
6. **Access and layout:** navigate the File menu by keyboard, dismiss with Escape, and check focus returns. At 320px verify the inspector stacks, fields remain reachable, and the page does not scroll sideways. Try fit/zoom with reduced motion enabled.

For visible UI changes, refresh `assets/frameboard-canvas.png` using the unmodified starter project at 1440 × 900, after fit and autosave finish. Update affected guides in the same change. In your handoff, list the entry points and checks you actually ran.
