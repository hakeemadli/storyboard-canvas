"use strict";

(() => {
  const savedProject = filesModule.readLocalProject();
  board.data = savedProject || projectModule.cleanProject(JSON.parse(document.querySelector("#example-data").textContent));
  board.selectedActId = board.data.acts[0].id;
  toolbarModule.bindToolbar();
  canvasModule.bindCanvas();
  canvasModule.render();
  if (savedProject) filesModule.setLocalSaveStatus("saved", "Restored from this device");
  requestAnimationFrame(canvasModule.fitCanvas);
})();
