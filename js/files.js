"use strict";

const filesModule = (() => {
  const LOCAL_SAVE_KEY = "frameboard:autosave:v1";

  let localSaveTimer = null;

  let localSavedAnnounced = false;
  let localSaveErrorAnnounced = false;

  function setLocalSaveStatus(state, message) {
    const indicator = document.querySelector("#local-save-status");
    indicator.dataset.state = state;
    indicator.querySelector(".save-label").textContent = message;
    const announcer = document.querySelector("#save-announcer");
    if (state === "saved") {
      if (!localSavedAnnounced) {
        announcer.textContent = message === "Restored from this device" ? "Project restored from this device." : "Project saved locally.";
        localSavedAnnounced = true;
      }
      localSaveErrorAnnounced = false;
    } else if (state === "error" && !localSaveErrorAnnounced) {
      announcer.textContent = "Local save failed. Export JSON to keep a backup.";
      localSaveErrorAnnounced = true;
    }
  }

  function readLocalProject() {
    try {
      const saved = localStorage.getItem(LOCAL_SAVE_KEY);
      return saved ? projectModule.cleanProject(JSON.parse(saved)) : null;
    } catch (error) {
      console.warn("Could not restore the local storyboard save.", error);
      return null;
    }
  }

  function scheduleLocalSave() {
    clearTimeout(localSaveTimer);
    setLocalSaveStatus("saving", "Saving here…");
    localSaveTimer = setTimeout(() => {
      try {
        localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify(board.data));
        setLocalSaveStatus("saved", "Saved on this device");
      } catch (error) {
        setLocalSaveStatus("error", "Local save failed");
        toolbarModule.setStatus("Could not save in this browser. Use Export JSON to keep a copy.");
      }
    }, 250);
  }

  function downloadJson() {
    const filename = `${(board.data.project.id || "storyboard").replace(/[^a-z0-9-_]+/gi, "-")}.json`;
    const blob = new Blob([JSON.stringify(board.data, null, 2) + "\n"], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
    toolbarModule.setStatus(`Downloaded ${filename}`);
  }

  function loadProject(data) {
    board.data = projectModule.cleanProject(data);
    board.selectedActId = board.data.acts[0].id;
    canvasModule.ensurePositions();
    board.selectedId = null;
    canvasModule.render();
    canvasModule.fitCanvas();
    toolbarModule.setStatus("Project loaded.");
  }

  return { readLocalProject, scheduleLocalSave, downloadJson, loadProject, setLocalSaveStatus };
})();
