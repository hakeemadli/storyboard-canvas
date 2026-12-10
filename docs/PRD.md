# Frameboard product requirements

**Scope:** the shipped schema-v1 editor. Frameboard lets a filmmaker plan the order, timing, and visual intent of shots, then hand the same editable board to a collaborator or agent as JSON.

| User task | Acceptance condition |
| --- | --- |
| Start or resume work | Opening the editor folder directly or via a static site shows a valid local save when available, otherwise the Moonward example. |
| Plan a sequence | Acts group scenes. Appending to an act and inserting after a specific card are distinct actions. Reordering acts keeps scene IDs and positions stable. |
| Arrange shots | Pan, zoom, fit, and drag work independently of the fixed Add act control. Moving an act moves its members; dropping a scene on another act changes membership. |
| Describe a shot | The inspector edits timing, framing, image reference, dialogue, and production notes. Project format changes preview proportions without discarding positions. |
| Hand off the board | JSON export/import retains scene IDs, membership, timing, positions, and embedded images. Compatible files without acts acquire a default act. |
| Avoid losing a draft | Autosave identifies local success or failure. Replacing a project offers export first, replace, or cancel. Destructive actions require confirmation; populated and last remaining acts cannot be deleted. |
| Use a narrow screen or keyboard | The inspector stacks below the canvas on narrow screens. Controls have accessible names, visible focus, and usable keyboard activation. Reduced-motion users can fit and zoom without animated transitions. |

## Boundaries

The portable artifact is a project JSON file. Browser storage holds one working copy, not an account, history, backup service, or shared workspace. The editor plans shots; it does not render a video. Changes that introduce cloud sync, collaboration, an offline installation requirement, or a new file schema need their own requirements and compatibility plan.

Use the [user guide](../USER-GUIDE.md) for field definitions and the [contributor checks](../CONTRIBUTING.md) to verify a change.
