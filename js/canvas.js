"use strict";

const canvasModule = (() => {
  const svg = d3.select("#canvas");
  const viewport = svg.select(".viewport");
  const actsLayer = svg.select(".act-frames");
  const cardsLayer = svg.select(".cards");
  const linksLayer = svg.select(".links");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let zoomBehavior;

  function canvasTransition(duration = 300) {
    return reduceMotion ? svg : svg.transition().duration(duration);
  }

  function updateCardSize() {
    const match = String(board.data.project.format || "16:9").match(/^(\d+)\s*:\s*(\d+)$/);
    const ratioWidth = match ? Number(match[1]) : 16;
    const ratioHeight = match ? Number(match[2]) : 9;
    board.cardWidth = ratioWidth < ratioHeight ? 190 : 226;
    board.thumbnailHeight = (board.cardWidth - 2) * ratioHeight / ratioWidth;
    board.cardHeight = board.thumbnailHeight + 100;
    if (board.data.canvas) {
      board.data.canvas.cardWidth = board.cardWidth;
      board.data.canvas.cardHeight = board.cardHeight;
      board.data.canvas.previewRatio = `${ratioWidth}:${ratioHeight}`;
    }
    d3.select("#thumb-clip rect").attr("width", board.cardWidth - 2).attr("height", board.thumbnailHeight);
  }

  function ensurePositions() {
    updateCardSize();
    board.data.scenes.forEach((scene, index) => {
      if (!scene.position || !Number.isFinite(scene.position.x) || !Number.isFinite(scene.position.y)) scene.position = { x: 80 + index * (board.cardWidth + 64), y: 90 };
    });
  }

  function render() {
    updateCardSize();
    toolbarModule.updateProjectName();
    renderActFrames();
    renderLinks();
    const cards = cardsLayer.selectAll("g.card").data(board.data.scenes, d => d.id);
    cards.exit().remove();
    const entered = cards.enter().append("g").attr("class", "card").attr("tabindex", 0).attr("role", "group")
      .on("keydown", (event, d) => {
        if (event.target.closest && event.target.closest(".node-action")) return;
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); commandsModule.selectScene(d.id); }
      });
    entered.append("rect").attr("class", "card-bg").attr("rx", 12);
    entered.append("rect").attr("class", d => `thumb accent-${((d.number - 1) % 3) + 1}`).attr("x", 1).attr("y", 1).attr("rx", 11);
    entered.append("rect").attr("class", "thumb-accent").attr("x", 1).attr("width", board.cardWidth - 2).attr("height", 12);
    entered.append("image").attr("class", "ref-image").attr("x", 1).attr("y", 1).attr("preserveAspectRatio", "xMidYMid slice").attr("clip-path", "url(#thumb-clip)");
    entered.append("text").attr("class", "scene-label").attr("x", 14).attr("y", 20);
    entered.append("text").attr("class", "title").attr("x", 14);
    entered.append("text").attr("class", "description").attr("x", 14);
    entered.append("text").attr("class", "description").attr("x", 14);
    entered.append("rect").attr("class", "time-pill").attr("y", 5).attr("height", 24).attr("rx", 12);
    entered.append("text").attr("class", "time-text").attr("y", 17).attr("text-anchor", "middle").attr("dominant-baseline", "central");
    entered.append("text").attr("class", "meta").attr("x", 14);
    const addControl = entered.append("g").attr("class", "node-action add-after").attr("role", "button").attr("tabindex", 0);
    addControl.append("rect").attr("width", 28).attr("height", 22).attr("rx", 11);
    addControl.append("text").attr("x", 14).attr("y", 11).text("+");
    const deleteControl = entered.append("g").attr("class", "node-action delete-node").attr("role", "button").attr("tabindex", 0);
    deleteControl.append("rect").attr("width", 22).attr("height", 22).attr("rx", 6);
    deleteControl.append("text").attr("x", 11).attr("y", 11).text("×");
    const merged = entered.merge(cards).classed("selected", d => d.id === board.selectedId)
      .attr("data-scene-id", d => d.id)
      .attr("transform", d => `translate(${d.position.x},${d.position.y})`)
      .attr("aria-label", d => `Scene ${d.number}: ${d.title}`)
      .each(function(d) {
        const card = d3.select(this);
        card.select(".card-bg").attr("width", board.cardWidth).attr("height", board.cardHeight);
        card.select(".thumb")
          .attr("class", `thumb accent-${((d.number - 1) % 3) + 1}`)
          .attr("width", board.cardWidth - 2).attr("height", board.thumbnailHeight);
        card.select(".thumb-accent")
          .attr("y", board.thumbnailHeight - 10)
          .attr("width", board.cardWidth - 2);
        card.select(".ref-image").attr("width", board.cardWidth - 2).attr("height", board.thumbnailHeight);
        card.select(".title").attr("y", board.thumbnailHeight + 22);
        card.selectAll(".description").each(function(_, i) { d3.select(this).attr("y", board.thumbnailHeight + 41 + i * 15); });
        card.select(".meta").attr("y", board.thumbnailHeight + 82);
        card.select(".add-after")
          .attr("transform", `translate(${board.cardWidth + 18},${board.cardHeight / 2 - 11})`)
          .attr("aria-label", `Add scene after ${d.title}`)
          .attr("title", `Add scene after ${d.title}`);
        card.select(".delete-node")
          .attr("transform", "translate(-20,-16)")
          .attr("aria-label", `Delete ${d.title}`)
          .attr("title", `Delete ${d.title}`);
        const image = d3.select(this).select(".ref-image");
        image.attr("href", d.image && d.image.src ? d.image.src : null)
          .attr("visibility", d.image && d.image.src ? "visible" : "hidden")
          .attr("aria-label", d.image && d.image.alt ? d.image.alt : "Scene image reference");
      })
      .on("mousedown.node-action", function(event) {
        if (event.target.closest && event.target.closest(".node-action")) {
          event.stopPropagation();
          event.stopImmediatePropagation();
        }
      })
      .on("click.node-action", function(event, d) {
        const action = event.target.closest && event.target.closest(".node-action");
        if (!action) return;
        event.stopPropagation();
        if (action.classList.contains("add-after")) commandsModule.addSceneAfter(d.id);
        else if (action.classList.contains("delete-node")) commandsModule.deleteScene(d);
      })
      .on("keydown.node-action", function(event, d) {
        if (event.key !== "Enter" && event.key !== " ") return;
        const action = event.target.closest && event.target.closest(".node-action");
        if (!action) return;
        event.preventDefault();
        event.stopPropagation();
        if (action.classList.contains("add-after")) commandsModule.addSceneAfter(d.id);
        else if (action.classList.contains("delete-node")) commandsModule.deleteScene(d);
      })
      .call(d3.drag().on("start", function(event, d) {
          const [x, y] = d3.pointer(event, viewport.node());
          d3.select(this).raise();
          d3.select(this)
            .attr("data-drag-offset-x", x - d.position.x)
            .attr("data-drag-offset-y", y - d.position.y)
            .attr("data-drag-start-x", d.position.x)
            .attr("data-drag-start-y", d.position.y)
            .attr("data-drag-moved", "false");
        })
        .on("drag", function(event, d) {
          const [x, y] = d3.pointer(event, viewport.node());
          d.position.x = x - Number(this.getAttribute("data-drag-offset-x"));
          d.position.y = y - Number(this.getAttribute("data-drag-offset-y"));
          if (Math.abs(d.position.x - Number(this.getAttribute("data-drag-start-x"))) > 2 ||
              Math.abs(d.position.y - Number(this.getAttribute("data-drag-start-y"))) > 2) {
            this.setAttribute("data-drag-moved", "true");
          }
          d3.select(this).attr("transform", `translate(${d.position.x},${d.position.y})`);
          renderActFrames();
          renderLinks();
          updateActDropTargets(d);
        })
        .on("end", function(event, d) {
          if (this.getAttribute("data-drag-moved") === "true") {
            const destinationId = actsLayer.selectAll(".act-frame.drop-target").node()?.__data__?.id;
            const destination = board.data.acts.find(act => act.id === destinationId);
            if (destination && destination.id !== d.actId) {
              const previousAct = board.data.acts.find(act => act.id === d.actId);
              d.actId = destination.id;
              board.selectedActId = destination.id;
              board.expandedActId = destination.id;
              if (previousAct && !board.data.scenes.some(scene => scene !== d && scene.actId === previousAct.id)) {
                previousAct.position = { ...d.position };
              }
              render();
              toolbarModule.setStatus(`Scene moved to ${destination.title}.`);
              return;
            }
            actsLayer.selectAll(".act-frame").classed("drop-target", false);
            render();
            toolbarModule.setStatus("Canvas position updated.");
          } else {
            commandsModule.selectScene(d.id);
          }
        }));
    merged.select(".scene-label").text(d => `SCENE ${String(d.number).padStart(2, "0")}  ·  ${projectModule.fmtTime(projectModule.sceneStart(board.data.scenes.indexOf(d)))}`);
    merged.select(".title").text(d => truncate(d.title, 25));
    merged.selectAll(".description").each(function(d, i) {
      const lines = wrapWords(d.visual || d.shot || "Add a visual description", 32);
      d3.select(this).text(lines[i] || "");
    });
    merged.each(function(d) {
      const card = d3.select(this);
      const label = card.select(".time-text").text(`${d.durationSec}s`);
      const width = Math.max(24, Math.ceil(label.node().getComputedTextLength()) + 8);
      const left = board.cardWidth - 12 - width;
      card.select(".time-pill").attr("x", left).attr("width", width);
      label.attr("x", left + width / 2);
    });
    merged.select(".meta").text(d => truncate(d.shot || "Shot type not set", 31));
    if (board.selectedId && !board.data.scenes.some(d => d.id === board.selectedId)) board.selectedId = null;
    inspectorModule.renderInspector();
    filesModule.scheduleLocalSave();
  }

  function actBounds(act) {
    const members = board.data.scenes.filter(scene => scene.actId === act.id);
    if (!members.length) {
      return { x: act.position.x - 56, y: act.position.y - 74, width: board.cardWidth + 104, height: board.cardHeight + 134, empty: true };
    }
    const minX = d3.min(members, scene => scene.position.x);
    const minY = d3.min(members, scene => scene.position.y);
    const maxX = d3.max(members, scene => scene.position.x + board.cardWidth);
    const maxY = d3.max(members, scene => scene.position.y + board.cardHeight);
    return { x: minX - 56, y: minY - 74, width: maxX - minX + 104, height: maxY - minY + 134, empty: false, minX, minY, maxX, maxY };
  }

  function updateActDropTargets(scene) {
    const centerX = scene.position.x + board.cardWidth / 2;
    const centerY = scene.position.y + board.cardHeight / 2;
    let targetId = null;
    for (const act of [...board.data.acts].filter(act => act.id !== scene.actId).sort((a, b) => b.order - a.order)) {
      const box = actBounds(act);
      if (centerX >= box.x && centerX <= box.x + box.width && centerY >= box.y && centerY <= box.y + box.height) {
        targetId = act.id;
        break;
      }
    }
    actsLayer.selectAll(".act-frame").classed("drop-target", act => act.id === targetId);
  }

  function renderActFrames() {
    const acts = [...board.data.acts].sort((a, b) => a.order - b.order);
    const groups = actsLayer.selectAll("g.act-frame").data(acts, act => act.id);
    groups.exit().remove();
    const entered = groups.enter().append("g").attr("class", "act-frame").attr("tabindex", 0).attr("role", "group")
      .on("click", (event, act) => {
        event.stopPropagation();
        board.selectedId = null;
        board.selectedActId = act.id;
        board.expandedActId = act.id;
        render();
        toolbarModule.setStatus(`New scenes will be added to ${act.title}.`);
      })
      .on("keydown", (event, act) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          board.selectedId = null;
          board.selectedActId = act.id;
          board.expandedActId = act.id;
          render();
          toolbarModule.setStatus(`New scenes will be added to ${act.title}.`);
        }
      });
    entered.append("rect").attr("class", "act-bg").attr("rx", 16);
    entered.append("text").attr("class", "act-title");
    entered.append("text").attr("class", "act-summary");
    const actAdd = entered.append("g").attr("class", "act-add-scene").attr("role", "button").attr("tabindex", 0);
    actAdd.append("rect").attr("width", 88).attr("height", 26).attr("rx", 13);
    actAdd.append("text").attr("x", 44).attr("y", 13).text("+ Add scene");
    actAdd
      .on("mousedown", event => { event.stopPropagation(); event.stopImmediatePropagation(); })
      .on("click", (event, act) => {
        event.stopPropagation();
        commandsModule.addSceneToAct(act.id);
      })
      .on("keydown", (event, act) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        event.stopPropagation();
        commandsModule.addSceneToAct(act.id);
      });
    const merged = entered.merge(groups).order().classed("active", act => act.id === board.selectedActId).attr("aria-label", act => `Act ${act.order}: ${act.title}`);
    merged.each(function(act) {
      const group = d3.select(this);
      const bounds = actBounds(act);
      const members = board.data.scenes.filter(scene => scene.actId === act.id);
      const duration = members.reduce((total, scene) => total + (Number(scene.durationSec) || 0), 0);
      group.select(".act-bg")
        .attr("x", bounds.x).attr("y", bounds.y)
        .attr("width", bounds.width).attr("height", bounds.height)
        .style("--act-color", act.color);
      group.select(".act-title")
        .attr("x", bounds.x + 16).attr("y", bounds.y + 24)
        .text(`ACT ${String(act.order).padStart(2, "0")}  ·  ${truncate(act.title.toUpperCase(), Math.max(18, Math.floor((bounds.width - 32) / 7)))}`);
      group.select(".act-summary")
        .attr("x", bounds.x + 16).attr("y", bounds.y + 43)
        .text(members.length ? `${members.length} scenes · ${projectModule.fmtTime(duration)}` : "Empty act · assign scenes from the inspector");
      group.select(".act-add-scene")
        .attr("transform", `translate(${bounds.x + bounds.width - 104},${bounds.y + bounds.height - 40})`)
        .attr("aria-label", `Add scene to ${act.title}`)
        .attr("title", `Add scene to ${act.title}`);
    });
    merged.call(d3.drag()
      .on("start", function() { d3.select(this).classed("dragging", true); })
      .on("drag", function(event, act) {
        act.position.x += event.dx;
        act.position.y += event.dy;
        board.data.scenes.filter(scene => scene.actId === act.id).forEach(scene => {
          scene.position.x += event.dx;
          scene.position.y += event.dy;
        });
        cardsLayer.selectAll("g.card").filter(scene => scene.actId === act.id)
          .attr("transform", scene => `translate(${scene.position.x},${scene.position.y})`);
        renderActFrames();
        renderLinks();
      })
      .on("end", function() {
        d3.select(this).classed("dragging", false);
        render();
        toolbarModule.setStatus("Act group moved.");
      }));
  }

  function renderLinks() {
    const ordered = [...board.data.scenes].sort((a, b) => a.number - b.number);
    linksLayer.selectAll("path").data(ordered.slice(0, -1).map((scene, i) => ({ from: scene, to: ordered[i + 1] })), d => d.from.id)
      .join("path").attr("d", d => {
        const x1 = d.from.position.x + board.cardWidth, y1 = d.from.position.y + board.cardHeight / 2;
        const x2 = d.to.position.x, y2 = d.to.position.y + board.cardHeight / 2;
        const bend = Math.max(35, (x2 - x1) * .45);
        return `M${x1},${y1} C${x1 + bend},${y1} ${x2 - bend},${y2} ${x2},${y2}`;
      }).attr("marker-end", "url(#arrow)");
  }

  function truncate(value, max) { const s = String(value || ""); return s.length > max ? s.slice(0, max - 1) + "…" : s; }

  function wrapWords(value, max) {
    const words = String(value).split(/\s+/); const lines = ["", ""];
    for (const word of words) {
      if (!lines[0] || (lines[0] + " " + word).length <= max) lines[0] += `${lines[0] ? " " : ""}${word}`;
      else if (!lines[1] || (lines[1] + " " + word).length <= max) lines[1] += `${lines[1] ? " " : ""}${word}`;
      else break;
    }
    return lines;
  }

  function fitCanvas() {
    if (!board.data.acts.length) { canvasTransition(250).call(zoomBehavior.transform, d3.zoomIdentity); return; }
    const w = svg.node().clientWidth, h = svg.node().clientHeight;
    const bounds = board.data.acts.map(act => actBounds(act));
    const minX = d3.min(bounds, box => box.x - 3), minY = d3.min(bounds, box => box.y);
    const maxX = d3.max(bounds, box => box.x + box.width + (box.empty ? 0 : 28));
    const maxY = d3.max(bounds, box => box.y + box.height);
    const scale = Math.min(1, (w - 90) / (maxX - minX), (h - 100) / (maxY - minY));
    const tx = (w - (maxX + minX) * scale) / 2, ty = (h - (maxY + minY) * scale) / 2;
    canvasTransition().call(zoomBehavior.transform, d3.zoomIdentity.translate(tx, ty).scale(Math.max(.2, scale)));
  }

  function bindCanvas() {
    zoomBehavior = d3.zoom().scaleExtent([.18, 2.5]).on("zoom", event => viewport.attr("transform", event.transform));
    svg.call(zoomBehavior).on("dblclick.zoom", null).on("click", event => {
      if (event.target === svg.node()) { board.selectedId = null; render(); }
    });
    document.querySelector("#zoom-in").addEventListener("click", () => canvasTransition().call(zoomBehavior.scaleBy, 1.25));
    document.querySelector("#zoom-out").addEventListener("click", () => canvasTransition().call(zoomBehavior.scaleBy, .8));
    document.querySelector("#zoom-fit").addEventListener("click", fitCanvas);
    window.addEventListener("resize", fitCanvas);
  }

  return { render, fitCanvas, ensurePositions, bindCanvas };
})();
