"use strict";

const commandsModule = (() => {
  function selectScene(id) {
    board.selectedId = id;
    board.selectedActId = board.data.scenes.find(scene => scene.id === id)?.actId || board.selectedActId;
    canvasModule.render();
  }

  function addSceneAfter(sceneId, targetActId = null) {
    const currentIndex = board.data.scenes.findIndex(scene => scene.id === sceneId);
    if (currentIndex < 0) return;
    const current = board.data.scenes[currentIndex];
    const actId = targetActId || current.actId;
    if (current.actId !== actId) {
      toolbarModule.setStatus("Scene insertion target changed. Select the intended act and try again.");
      return;
    }
    board.selectedActId = actId;
    const insertionX = current.position.x + board.cardWidth + 64;
    const horizontalStep = board.cardWidth + 64;
    board.data.scenes.slice(currentIndex + 1).forEach(scene => {
      const verticallyOverlaps = scene.position.y < current.position.y + board.cardHeight &&
        scene.position.y + board.cardHeight > current.position.y;
      if (verticallyOverlaps && scene.position.x >= insertionX - board.cardWidth) scene.position.x += horizontalStep;
    });
    const number = current.number + 1;
    const scene = {
      id: `scene-${Date.now().toString(36)}`, number, title: `New scene ${number}`,
      durationSec: 4, shot: "", visual: "", audio: "", notes: "", actId,
      position: { x: insertionX, y: current.position.y }
    };
    board.data.scenes.splice(currentIndex + 1, 0, scene);
    board.data.scenes.forEach((item, index) => item.number = index + 1);
    board.selectedId = scene.id;
    canvasModule.render();
    canvasModule.fitCanvas();
    toolbarModule.setStatus(`Scene added after ${current.title}.`);
  }

  function deleteScene(scene) {
    if (!confirm(`Delete “${scene.title}”?`)) return;
    const act = board.data.acts.find(item => item.id === scene.actId);
    board.data.scenes = board.data.scenes.filter(item => item.id !== scene.id);
    board.data.scenes.forEach((item, index) => item.number = index + 1);
    if (act && !board.data.scenes.some(item => item.actId === act.id)) act.position = { ...scene.position };
    board.selectedId = null;
    canvasModule.render();
    canvasModule.fitCanvas();
    toolbarModule.setStatus("Scene deleted.");
  }

  function addAct() {
    const order = board.data.acts.length + 1;
    const maxRight = board.data.scenes.length
      ? d3.max(board.data.scenes, scene => scene.position.x + board.cardWidth)
      : d3.max(board.data.acts, act => act.position.x + board.cardWidth + 46);
    const y = board.data.scenes.length ? d3.min(board.data.scenes, scene => scene.position.y) : 90;
    const act = {
      id: `act-${Date.now().toString(36)}`,
      title: `Act ${order}`,
      order,
      color: projectModule.ACT_COLORS[(order - 1) % projectModule.ACT_COLORS.length],
      position: { x: maxRight + 150, y }
    };
    board.data.acts.push(act);
    board.selectedActId = act.id;
    board.selectedId = null;
    canvasModule.render();
    canvasModule.fitCanvas();
    toolbarModule.setStatus(`${act.title} created. New scenes will be added to this act.`);
  }

  function deleteAct(actId) {
    const act = board.data.acts.find(item => item.id === actId);
    if (!act) return;
    if (board.data.scenes.some(scene => scene.actId === act.id)) {
      toolbarModule.setStatus("Move this act’s scenes to another act before deleting it.");
      return;
    }
    if (board.data.acts.length === 1) {
      toolbarModule.setStatus("A project must keep at least one act.");
      return;
    }
    if (!confirm(`Delete empty act “${act.title}”?`)) return;
    board.data.acts = board.data.acts.filter(item => item.id !== act.id);
    board.data.acts.forEach((item, index) => item.order = index + 1);
    if (board.selectedActId === act.id) board.selectedActId = board.data.acts[0].id;
    canvasModule.render();
    canvasModule.fitCanvas();
    toolbarModule.setStatus("Empty act deleted.");
  }

  function moveAct(actId, direction) {
    const acts = [...board.data.acts].sort((a, b) => a.order - b.order);
    const index = acts.findIndex(act => act.id === actId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= acts.length) return;
    [acts[index], acts[target]] = [acts[target], acts[index]];
    acts.forEach((act, order) => act.order = order + 1);
    board.data.acts = acts;
    const sceneOrder = [...board.data.scenes].sort((a, b) => a.number - b.number);
    board.data.scenes = acts.flatMap(act => sceneOrder.filter(scene => scene.actId === act.id));
    board.data.scenes.forEach((scene, order) => scene.number = order + 1);
    canvasModule.render();
    toolbarModule.setStatus("Act order updated.");
  }

  function addSceneToAct(actId) {
    const act = board.data.acts.find(item => item.id === actId) || board.data.acts[0];
    const members = board.data.scenes.filter(item => item.actId === act.id).sort((a, b) => a.number - b.number);
    const last = members[members.length - 1];
    if (last) {
      addSceneAfter(last.id, act.id);
      return;
    }
    const number = board.data.scenes.length + 1;
    const position = { ...act.position };
    const scene = { id: `scene-${Date.now().toString(36)}`, number, title: `New scene ${number}`, durationSec: 4, shot: "", visual: "", audio: "", notes: "", actId: act.id, position };
    board.data.scenes.push(scene);
    board.selectedActId = act.id;
    board.selectedId = scene.id;
    canvasModule.render();
    canvasModule.fitCanvas();
    toolbarModule.setStatus(`New scene added to ${act.title}.`);
  }

  return { selectScene, addSceneAfter, deleteScene, addAct, deleteAct, moveAct, addSceneToAct };
})();
