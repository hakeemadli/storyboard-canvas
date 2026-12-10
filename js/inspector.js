"use strict";

const inspectorModule = (() => {
  const inspector = document.querySelector("#inspector-content");

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  }

  function renderInspector() {
    const scene = board.data.scenes.find(d => d.id === board.selectedId);
    if (scene) renderSceneEditor(scene);
    else renderOverview();
  }

  function actRow(act) {
    const members = board.data.scenes.filter(item => item.actId === act.id);
    const count = members.length;
    const runtime = members.reduce((total, item) => total + (Number(item.durationSec) || 0), 0);
    const sceneRows = [...members].sort((a, b) => a.number - b.number).map(item =>
      `<button class="act-scene-link" data-scene-id="${escapeHtml(item.id)}"><span>SCENE ${String(item.number).padStart(2, "0")} · ${escapeHtml(item.title)}</span><span>${item.durationSec}s</span></button>`
    ).join("");
    return `<div class="act-manager-entry">
      <div class="act-item">
        <label class="field"><span>Act ${String(act.order).padStart(2, "0")} · ${count} scenes · ${projectModule.fmtTime(runtime)}</span><input class="act-title" data-act-id="${escapeHtml(act.id)}" value="${escapeHtml(act.title)}"></label>
        <div class="act-order-actions">
          <button class="move-act" data-act-id="${escapeHtml(act.id)}" data-direction="-1" ${act.order === 1 ? "disabled" : ""} aria-label="Move ${escapeHtml(act.title)} earlier" title="Move act earlier">↑</button>
          <button class="move-act" data-act-id="${escapeHtml(act.id)}" data-direction="1" ${act.order === board.data.acts.length ? "disabled" : ""} aria-label="Move ${escapeHtml(act.title)} later" title="Move act later">↓</button>
          <button class="danger delete-act" data-act-id="${escapeHtml(act.id)}" ${count || board.data.acts.length === 1 ? "disabled" : ""} title="${count ? "Move its scenes to another act first" : board.data.acts.length === 1 ? "A project needs at least one act" : "Delete empty act"}">Delete</button>
        </div>
      </div>
      <details class="act-scenes" data-act-id="${escapeHtml(act.id)}" ${board.expandedActId === act.id ? "open" : ""}>
        <summary>Scenes in this act (${count})</summary>
        <div class="act-scene-list">${sceneRows || `<div class="empty">No scenes assigned yet.</div>`}</div>
      </details>
    </div>`;
  }

  function renderOverview() {
    const actRows = [...board.data.acts].sort((a, b) => a.order - b.order).map(actRow).join("");
    inspector.innerHTML = `<div class="inspector-head"><div><div class="eyebrow">Project overview</div><h1>${escapeHtml(board.data.project.title)}</h1></div></div>
      <p class="empty">${escapeHtml(board.data.project.description || "Select a scene card to edit its storyboard details.")}</p>
       <h2>Project settings</h2>
       <div class="field-row"><label class="field"><span>Format</span><select id="project-format">${["16:9", "9:16", "1:1", "4:3", "Custom"].map(v => `<option${board.data.project.format === v ? " selected" : ""}>${v}</option>`).join("")}</select></label>
      <label class="field"><span>Frame rate</span><input id="project-fps" type="number" min="1" max="240" value="${escapeHtml(board.data.project.frameRate)}"></label></div>
      <label class="field"><span>Project title</span><input id="project-title" value="${escapeHtml(board.data.project.title)}"></label>
      <label class="field"><span>Project description</span><textarea id="project-description">${escapeHtml(board.data.project.description)}</textarea></label>
       <h2>Acts</h2>
       <div class="eyebrow">Selected act: ${escapeHtml(board.data.acts.find(act => act.id === board.selectedActId)?.title || board.data.acts[0].title)}</div>
      <div class="act-list">${actRows}</div>
      <div class="eyebrow">${board.data.scenes.length} scenes · ${projectModule.fmtTime(projectModule.totalDuration())} total</div>
      <p class="help">Changes save in this browser automatically. Use <b>Export JSON</b> to make a portable backup or move the project to another device.</p>`;
    bindProjectFields();
    inspector.querySelectorAll(".act-title").forEach(input => input.addEventListener("change", () => {
      const act = board.data.acts.find(item => item.id === input.dataset.actId);
      if (!act) return;
      act.title = input.value.trim() || `Act ${act.order}`;
      canvasModule.render();
      canvasModule.fitCanvas();
      toolbarModule.setStatus("Act renamed.");
    }));
    inspector.querySelectorAll(".delete-act").forEach(button => button.addEventListener("click", () => commandsModule.deleteAct(button.dataset.actId)));
    inspector.querySelectorAll(".move-act").forEach(button => button.addEventListener("click", () => commandsModule.moveAct(button.dataset.actId, Number(button.dataset.direction))));
    inspector.querySelectorAll(".act-scenes").forEach(details => details.addEventListener("toggle", () => {
      board.expandedActId = details.open ? details.dataset.actId : board.expandedActId === details.dataset.actId ? null : board.expandedActId;
    }));
    inspector.querySelectorAll(".act-scene-link").forEach(button => button.addEventListener("click", () => commandsModule.selectScene(button.dataset.sceneId)));
  }

  function renderSceneEditor(scene) {
    inspector.innerHTML = `<div class="inspector-head"><div><div class="eyebrow">Scene ${String(scene.number).padStart(2, "0")} · ${projectModule.fmtTime(projectModule.sceneStart(board.data.scenes.indexOf(scene)))}</div><h1>Edit scene</h1></div><button id="close-inspector" aria-label="Close scene editor">×</button></div>
       <label class="field"><span>Scene title</span><input data-key="title" value="${escapeHtml(scene.title)}"></label>
       <h2>Sequence &amp; timing</h2>
      <div class="field-row"><label class="field"><span>Number</span><input data-key="number" type="number" min="1" value="${escapeHtml(scene.number)}"></label>
      <label class="field"><span>Duration (sec)</span><input data-key="durationSec" type="number" min="0" step="0.5" value="${escapeHtml(scene.durationSec)}"></label></div>
      <label class="field"><span>Act / group</span><select data-key="actId">${[...board.data.acts].sort((a, b) => a.order - b.order).map(act => `<option value="${escapeHtml(act.id)}"${scene.actId === act.id ? " selected" : ""}>Act ${String(act.order).padStart(2, "0")} · ${escapeHtml(act.title)}</option>`).join("")}</select></label>
       <h2>Picture</h2>
       <label class="field"><span>Shot type</span><input data-key="shot" value="${escapeHtml(scene.shot)}" placeholder="e.g. Wide, slow push-in"></label>
      <label class="field"><span>Visual / action</span><textarea class="tall" data-key="visual" placeholder="What do we see?">${escapeHtml(scene.visual)}</textarea></label>
      <div class="eyebrow reference-heading">Image reference</div>
      ${scene.image && scene.image.src ? `<img src="${escapeHtml(scene.image.src)}" alt="${escapeHtml(scene.image.alt)}" class="reference-preview">` : `<p class="empty">No image attached. Add a URL or upload an image; uploads are embedded in the JSON.</p>`}
      <label class="field"><span>Image URL or data URI</span><input id="image-src" value="${escapeHtml(scene.image?.src || "")}" placeholder="https://… or add an image file below"></label>
      <label class="field"><span>Image description (alt text)</span><input id="image-alt" value="${escapeHtml(scene.image?.alt || "")}" placeholder="Describe what the image shows"></label>
      <label class="field"><span>Caption / reference note</span><input id="image-caption" value="${escapeHtml(scene.image?.caption || "")}" placeholder="Optional context for the agent"></label>
       <label class="field"><span>Upload image</span><input id="image-file" type="file" accept="image/*"></label>
       <h2>Sound &amp; notes</h2>
       <label class="field"><span>Audio / dialogue</span><textarea data-key="audio" placeholder="Sound, music, dialogue…">${escapeHtml(scene.audio)}</textarea></label>
      <label class="field"><span>Production notes</span><textarea data-key="notes" placeholder="Direction, transitions, constraints…">${escapeHtml(scene.notes)}</textarea></label>
      <div class="inspector-actions"><button id="delete-scene" class="danger">Delete scene</button><span class="eyebrow">${escapeHtml(scene.id)}</span></div>`;
    inspector.querySelector("#close-inspector").addEventListener("click", () => { board.selectedId = null; canvasModule.render(); });
    const updateImage = (key, value) => {
      if (key === "src" && !projectModule.validImageSource(value)) {
        toolbarModule.setStatus("Image source must be an http(s) URL or image data URI.");
        return;
      }
      scene.image = { src: scene.image?.src || "", alt: scene.image?.alt || "", caption: scene.image?.caption || "", [key]: value };
      canvasModule.render();
      const focused = inspector.querySelector(`#image-${key}`);
      if (focused) { focused.focus(); focused.setSelectionRange?.(focused.value.length, focused.value.length); }
    };
    inspector.querySelector("#image-src").addEventListener("input", e => updateImage("src", e.target.value));
    inspector.querySelector("#image-alt").addEventListener("input", e => updateImage("alt", e.target.value));
    inspector.querySelector("#image-caption").addEventListener("input", e => updateImage("caption", e.target.value));
    inspector.querySelector("#image-file").addEventListener("change", async e => {
      const file = e.target.files[0]; if (!file) return;
      if (!file.type.startsWith("image/")) { toolbarModule.setStatus("Choose an image file."); e.target.value = ""; return; }
      if (file.size > 4 * 1024 * 1024) { toolbarModule.setStatus("Image is over 4 MB. Resize it before embedding in the project JSON."); e.target.value = ""; return; }
      const reader = new FileReader();
      reader.onload = () => {
        scene.image = { src: String(reader.result), alt: scene.image?.alt || file.name, caption: scene.image?.caption || "" };
        canvasModule.render(); commandsModule.selectScene(scene.id); toolbarModule.setStatus(`Embedded ${file.name}. It is saved in this browser; use Export JSON for a backup.`);
      };
      reader.onerror = () => toolbarModule.setStatus("Could not read image file.");
      reader.readAsDataURL(file);
    });
    inspector.querySelectorAll("[data-key]").forEach(input => {
      input.addEventListener("input", () => {
        const key = input.dataset.key;
        const start = input.selectionStart, end = input.selectionEnd;
        if (key === "actId") {
          const previousAct = board.data.acts.find(act => act.id === scene.actId);
          scene.actId = input.value;
          board.selectedActId = scene.actId;
          if (previousAct && !board.data.scenes.some(item => item.id !== scene.id && item.actId === previousAct.id)) {
            previousAct.position = { ...scene.position };
          }
        } else scene[key] = key === "number" || key === "durationSec" ? Math.max(0, Number(input.value) || 0) : input.value;
        canvasModule.render();
        if (key === "actId") canvasModule.fitCanvas();
        const focused = inspector.querySelector(`[data-key="${key}"]`);
        if (focused) {
          focused.focus();
          if (start !== null && end !== null) focused.setSelectionRange?.(start, end);
        }
      });
    });
    inspector.querySelector("#delete-scene").addEventListener("click", () => {
      commandsModule.deleteScene(scene);
    });
  }

  function bindProjectFields() {
    inspector.querySelector("#project-title").addEventListener("input", e => { board.data.project.title = e.target.value; toolbarModule.updateProjectName(); filesModule.scheduleLocalSave(); });
    inspector.querySelector("#project-description").addEventListener("input", e => { board.data.project.description = e.target.value; filesModule.scheduleLocalSave(); });
    inspector.querySelector("#project-format").addEventListener("change", e => {
      board.data.project.format = e.target.value;
      canvasModule.render();
      canvasModule.fitCanvas();
      toolbarModule.setStatus(`Scene nodes resized to ${e.target.value}.`);
    });
    inspector.querySelector("#project-fps").addEventListener("input", e => { board.data.project.frameRate = Number(e.target.value) || 24; filesModule.scheduleLocalSave(); });
  }

  return { renderInspector };
})();
