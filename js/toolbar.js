"use strict";

const toolbarModule = (() => {
  const status = document.querySelector("#status");

  let pendingReplacement = null;

  const fileMenuButton = document.querySelector("#file-menu-button");
  const fileMenu = document.querySelector("#file-menu");
  const replaceDialog = document.querySelector("#replace-dialog");

  function setStatus(message) { status.textContent = message; }

  function updateProjectName() {
    const title = board.data.project.title || "Untitled storyboard";
    const name = document.querySelector("#project-name");
    name.textContent = title;
    name.title = title;
    name.setAttribute("aria-label", `Project: ${title}`);
  }

  function fileMenuItems() { return [...fileMenu.querySelectorAll('[role="menuitem"]')]; }

  function setFileMenuOpen(open, focusIndex = 0, restoreFocus = false) {
    fileMenu.hidden = !open;
    fileMenuButton.setAttribute("aria-expanded", String(open));
    if (open) fileMenuItems()[focusIndex]?.focus();
    else if (restoreFocus) fileMenuButton.focus();
  }

  function requestProjectReplacement(action) {
    setFileMenuOpen(false);
    pendingReplacement = action;
    fileMenuButton.focus();
    replaceDialog.showModal();
  }

  function finishProjectReplacement(exportFirst) {
    const action = pendingReplacement;
    pendingReplacement = null;
    replaceDialog.close();
    fileMenuButton.focus();
    if (exportFirst) filesModule.downloadJson();
    action?.();
  }

  function bindToolbar() {
    fileMenuButton.addEventListener("click", () => setFileMenuOpen(fileMenu.hidden));
    fileMenuButton.addEventListener("keydown", event => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setFileMenuOpen(true, event.key === "ArrowUp" ? fileMenuItems().length - 1 : 0);
      }
    });
    fileMenu.addEventListener("keydown", event => {
      const items = fileMenuItems();
      const index = items.indexOf(document.activeElement);
      if (event.key === "Escape") {
        event.preventDefault();
        setFileMenuOpen(false, 0, true);
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const direction = event.key === "ArrowDown" ? 1 : -1;
        items[(index + direction + items.length) % items.length]?.focus();
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        items[event.key === "Home" ? 0 : items.length - 1]?.focus();
      } else if (event.key === "Tab") {
        setFileMenuOpen(false);
      }
    });
    document.addEventListener("pointerdown", event => {
      if (!event.target.closest(".file-menu") && !fileMenu.hidden) setFileMenuOpen(false);
    });
    replaceDialog.addEventListener("close", () => {
      pendingReplacement = null;
      fileMenuButton.focus();
    });
    document.querySelector("#replace-cancel").addEventListener("click", () => replaceDialog.close());
    document.querySelector("#replace-now").addEventListener("click", () => finishProjectReplacement(false));
    document.querySelector("#replace-export").addEventListener("click", () => finishProjectReplacement(true));

    document.querySelector("#open-button").addEventListener("click", () => {
      requestProjectReplacement(() => document.querySelector("#file-input").click());
    });
    document.querySelector("#file-input").addEventListener("change", async event => {
      const file = event.target.files[0]; if (!file) return;
      try { filesModule.loadProject(JSON.parse(await file.text())); }
      catch (error) { setStatus(`Could not load JSON: ${error.message}`); }
      event.target.value = "";
    });
    document.querySelector("#example-button").addEventListener("click", () => {
      requestProjectReplacement(() => filesModule.loadProject(JSON.parse(document.querySelector("#example-data").textContent)));
    });
    document.querySelector("#add-act-button").addEventListener("click", commandsModule.addAct);
    document.querySelector("#save-button").addEventListener("click", filesModule.downloadJson);
  }

  return { bindToolbar, updateProjectName, setStatus };
})();
