"use strict";

const projectModule = (() => {
  const theme = getComputedStyle(document.documentElement);
  const ACT_COLORS = ["--color-secondary", "--color-primary"].map(token => theme.getPropertyValue(token).trim());

  function validImageSource(src) {
    return !src || /^(https?:\/\/|data:image\/(?:png|jpeg|gif|webp|svg\+xml)(?:;[^,]*)?,)/i.test(src);
  }

  function totalDuration() { return board.data.scenes.reduce((sum, scene) => sum + (Number(scene.durationSec) || 0), 0); }

  function fmtTime(seconds) {
    const s = Math.max(0, Math.floor(seconds || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  function sceneStart(index) {
    return board.data.scenes.slice(0, index).reduce((sum, scene) => sum + (Number(scene.durationSec) || 0), 0);
  }

  function cleanProject(input) {
    if (!input || typeof input !== "object" || !input.project || !Array.isArray(input.scenes)) throw new Error("Expected a project object and a scenes array.");
    const copy = structuredClone(input);
    copy.schemaVersion = 1;
    copy.project = { id: "storyboard-project", title: "Untitled storyboard", format: "16:9", frameRate: 24, description: "", ...copy.project };
    copy.canvas = { gap: 66, ...(copy.canvas || {}) };
    const fallbackCardWidth = copy.project.format === "9:16" ? 190 : 226;
    const rawActs = Array.isArray(copy.acts) && copy.acts.length
      ? copy.acts
      : [{ id: "act-01", title: "Act 1", order: 1, position: { x: 80, y: 90 } }];
    const usedActIds = new Set();
    copy.acts = rawActs.map((act, index) => {
      const id = String(act.id || `act-${String(index + 1).padStart(2, "0")}`);
      if (usedActIds.has(id)) throw new Error(`Duplicate act id: ${id}`);
      usedActIds.add(id);
      return {
        id,
        title: String(act.title || `Act ${index + 1}`),
        order: index + 1,
        color: /^#[0-9a-f]{6}$/i.test(String(act.color || "")) ? act.color : ACT_COLORS[index % ACT_COLORS.length],
        position: act.position && Number.isFinite(Number(act.position.x)) && Number.isFinite(Number(act.position.y))
          ? { x: Number(act.position.x), y: Number(act.position.y) }
          : { x: 80 + index * (fallbackCardWidth + 180), y: 90 }
      };
    });
    const fallbackActId = copy.acts[0].id;
    const used = new Set();
    copy.scenes = copy.scenes.map((scene, index) => {
      const id = String(scene.id || `scene-${String(index + 1).padStart(2, "0")}`);
      if (used.has(id)) throw new Error(`Duplicate scene id: ${id}`);
      used.add(id);
      const image = scene.image && typeof scene.image === "object"
        ? { src: String(scene.image.src || ""), alt: String(scene.image.alt || ""), caption: String(scene.image.caption || "") }
        : { src: "", alt: "", caption: "" };
      if (!validImageSource(image.src)) throw new Error(`Unsupported image source in ${id}; use an http(s) URL or image data URI.`);
      const actId = usedActIds.has(String(scene.actId || "")) ? String(scene.actId) : fallbackActId;
      return {
        id, number: Number(scene.number) || index + 1, title: String(scene.title || `Scene ${index + 1}`),
        durationSec: Math.max(0, Number(scene.durationSec) || 0), shot: String(scene.shot || ""),
        visual: String(scene.visual || ""), audio: String(scene.audio || ""), notes: String(scene.notes || ""), actId,
        image,
        position: scene.position && Number.isFinite(Number(scene.position.x)) && Number.isFinite(Number(scene.position.y))
          ? { x: Number(scene.position.x), y: Number(scene.position.y) }
          : { x: 80 + index * (fallbackCardWidth + 64), y: 90 }
      };
    });
    return copy;
  }

  return { cleanProject, validImageSource, totalDuration, fmtTime, sceneStart, ACT_COLORS };
})();
