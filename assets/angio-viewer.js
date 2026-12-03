(() => {
  const root = document.querySelector("[data-angio-viewer]");
  if (!root) return;

  const nodes = Object.fromEntries(Array.from(root.querySelectorAll("[data-role]"), el => [el.dataset.role, el]));
  const actions = Object.fromEntries(Array.from(root.querySelectorAll("button[data-action]"), el => [el.dataset.action, el]));
  const tools = Array.from(root.querySelectorAll("button[data-tool]"));
  const { video, image, stage, layer, overlay, boxes, heat, notes, seek } = nodes;
  const sampleUrl = video.src;
  const sampleName = new URL(sampleUrl).pathname.split("/").pop();
  const svgNS = "http://www.w3.org/2000/svg";
  const number = Number.isFinite;
  const clamp = (value, min, max) => Math.min(max, Math.max(value, min));

  let media, objectUrl, findings = [], drawings = [];
  let loadId = 0, resultId = 0;
  let zoom = 1, x = 0, y = 0, tool = "pan", gesture;

  function svg(tag, attrs, text) {
    const node = document.createElementNS(svgNS, tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (text) node.textContent = text;
    return node;
  }

  function timeText(value) {
    const sec = Math.max(0, Math.floor(value || 0));
    return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
  }

  function status(message = "") {
    nodes.status.hidden = !message;
    nodes.status.textContent = message;
  }

  function updateControls() {
    const ready = Boolean(media?.width);
    const playing = ready && media.kind === "video" && media.duration > 0;
    nodes.playback.hidden = nodes.timeline.hidden = media?.kind !== "video";
    seek.disabled = actions.play.disabled = actions.back.disabled = actions.forward.disabled = actions.loop.disabled = !playing;
    actions["preview-play"].disabled = !playing;
    nodes.speed.disabled = !playing;
    actions["result-picker"].disabled = !ready;
    actions["zoom-in"].disabled = !ready || zoom >= 4;
    actions["zoom-out"].disabled = !ready || zoom <= 1;
    actions.reset.disabled = !ready;
    actions.undo.disabled = !drawings.length;
    tools.forEach(btn => { btn.disabled = !ready; });
    nodes.zoom.textContent = zoom + "×";
    nodes["show-boxes"].disabled = !findings.length;
    nodes["show-heat"].disabled = !findings.some(f => f.heat);
    nodes["heat-opacity"].disabled = nodes["show-heat"].disabled || !nodes["show-heat"].checked;
  }

  function layout() {
    if (!media?.width) return;
    const fit = Math.min(stage.clientWidth / media.width, stage.clientHeight / media.height);
    if (!fit) return;
    const width = media.width * fit, height = media.height * fit;
    layer.style.width = width + "px";
    layer.style.height = height + "px";
    const dx = Math.max(0, (width * zoom - stage.clientWidth) / 2);
    const dy = Math.max(0, (height * zoom - stage.clientHeight) / 2);
    x = clamp(x, -dx, dx);
    y = clamp(y, -dy, dy);
    layer.style.transform = "translate(" + x + "px," + y + "px) scale(" + zoom + ")";
  }

  function changeZoom(value) {
    zoom = clamp(value, 1, 4);
    layout();
    updateControls();
  }

  function chooseTool(value) {
    tool = value;
    stage.dataset.tool = value;
    tools.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.tool === value)));
    nodes["text-prompt"].hidden = value !== "text";
  }

  function drawFrame() {
    if (!media?.width) return;
    const t = media.kind === "video" ? video.currentTime : 0;
    const displayTime = Math.min(t, media.duration - 0.0001);
    for (const f of findings) {
      const active = media.kind === "image" || (displayTime >= f.start && displayTime < f.end);
      f.boxNode.toggleAttribute("hidden", !active);
      f.heatNode?.toggleAttribute("hidden", !active);
      f.row.toggleAttribute("data-active", active);
    }
    drawings.forEach(mark => mark.node.toggleAttribute("hidden", Math.abs(t - mark.at) > 0.12));
  }

  function syncPlayback() {
    if (media?.kind !== "video" || !media.width) return;
    seek.value = video.currentTime;
    seek.setAttribute("aria-valuetext", timeText(video.currentTime));
    nodes.time.textContent = timeText(video.currentTime) + " / " + timeText(media.duration);
    actions.play.textContent = video.paused || video.ended ? "재생" : "일시정지";
    drawFrame();
  }

  function jump(time) {
    if (!media?.duration) return;
    video.currentTime = clamp(time, 0, media.duration);
    actions["preview-play"].hidden = true;
    syncPlayback();
  }

  function setFindings(items, isSample = false) {
    findings = items;
    boxes.replaceChildren();
    heat.replaceChildren();
    nodes.findings.replaceChildren();
    for (const f of findings) {
      const px = f.x * media.width, py = f.y * media.height;
      const w = f.width * media.width, h = f.height * media.height;
      f.boxNode = svg("rect", {x: px, y: py, width: w, height: h, rx: 2,
        fill: "none", stroke: "#ffdc82", "stroke-width": 2, "vector-effect": "non-scaling-stroke"});
      boxes.append(f.boxNode);
      if (f.heat) {
        f.heatNode = svg("ellipse", {cx: px + w / 2, cy: py + h / 2,
          rx: w * 0.78, ry: h * 0.78, fill: "url(#angio-heat)"});
        heat.append(f.heatNode);
      }
      f.row = document.createElement("li");
      if (media.kind === "video") {
        const button = document.createElement("button");
        button.type = "button";
        const label = document.createElement("span");
        label.textContent = f.label;
        const time = document.createElement("time");
        time.dateTime = "PT" + f.start + "S";
        time.textContent = timeText(f.start);
        button.append(label, time);
        button.addEventListener("click", () => { video.pause(); jump(f.start); });
        f.row.append(button);
      } else {
        f.row.textContent = f.label;
      }
      nodes.findings.append(f.row);
    }
    nodes["result-description"].textContent = isSample
      ? "박스와 히트맵은 뷰어 체험을 위해 지정한 예시입니다."
      : findings.length ? "불러온 결과 파일의 관심 영역입니다." : "영상에 맞는 결과 JSON을 선택하면 표시 영역이 나타납니다.";
    updateControls();
    drawFrame();
  }

  function parseResult(data, target) {
    if (data?.version !== 1 || !Array.isArray(data.findings) || data.findings.length > 50) {
      throw new Error("예제 JSON 형식으로 관심 영역을 최대 50개까지 넣어 주세요.");
    }
    if (data.media?.name !== target.name || data.media.width !== target.width || data.media.height !== target.height) {
      throw new Error("결과 JSON의 파일명과 이미지 크기가 열린 영상과 일치해야 합니다.");
    }
    return data.findings.map(item => {
      const { x, y, width, height, start, end, label, heat } = item || {};
      if (![x, y, width, height].every(number) || x < 0 || y < 0 || width <= 0 || height <= 0
          || x + width > 1 || y + height > 1 || typeof label !== "string" || !label.trim() || label.length > 72
          || (target.kind === "video" && (![start, end].every(number) || start < 0
            || start >= end || start >= target.duration || end > target.duration + 0.03))) {
        throw new Error("표시 이름, 영상 범위 안의 좌표와 시간 구간을 확인해 주세요.");
      }
      return {x, y, width, height, start, end, label: label.trim(), heat: heat === true};
    });
  }

  async function loadSampleResult() {
    const currentLoad = loadId, currentResult = ++resultId;
    try {
      const response = await fetch(nodes["sample-result"].href);
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (currentLoad === loadId && currentResult === resultId) setFindings(parseResult(data, media), true);
    } catch {
      if (currentLoad === loadId && currentResult === resultId) status("예제 결과를 불러오지 못했습니다. 예제로 돌아가 다시 시도해 주세요.");
    }
  }

  function completeMedia(width, height, duration = 0) {
    if (!width || !height || media.width) return;
    if (!number(duration)) return status("재생 길이를 확인할 수 없습니다. MP4나 재생 길이가 포함된 WebM을 선택해 주세요.");
    Object.assign(media, {width, height, duration});
    overlay.setAttribute("viewBox", [0, 0, width, height].join(" "));
    seek.max = duration;
    layout();
    updateControls();
    syncPlayback();
    if (media.sample) loadSampleResult();
  }

  function switchMedia(file = null) {
    const ext = file?.name.split(".").pop()?.toLowerCase();
    const kind = !file || ["mp4", "webm"].includes(ext) ? "video"
      : ["png", "jpg", "jpeg"].includes(ext) ? "image" : null;
    if (!kind || (file && !file.size)) {
      status("MP4, WebM, PNG 또는 JPEG 파일을 선택해 주세요.");
      return;
    }
    video.pause();
    ++loadId;
    ++resultId;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = file ? URL.createObjectURL(file) : null;
    media = {name: file?.name ?? sampleName, kind, sample: !file, src: objectUrl ?? sampleUrl};
    drawings = [];
    gesture = null;
    notes.replaceChildren();
    x = y = 0;
    nodes["annotation-text"].value = "";
    nodes.speed.value = "1";
    video.playbackRate = 1;
    video.loop = false;
    actions.loop.setAttribute("aria-pressed", "false");
    changeZoom(1);
    chooseTool("pan");
    setFindings([]);
    status();

    video.hidden = kind !== "video";
    image.hidden = kind !== "image";
    actions["preview-play"].hidden = kind !== "video";
    nodes["source-type"].textContent = file ? "로컬 파일" : "실제 촬영";
    nodes["source-name"].textContent = file?.name ?? "공개 관상동맥 조영 영상";
    video.setAttribute("aria-label", file ? "불러온 영상" : "공개된 실제 관상동맥 조영 영상");
    if (kind === "video") {
      image.removeAttribute("src");
      video.src = media.src;
    } else {
      video.removeAttribute("src");
      image.src = media.src;
    }
    video.load();
    seek.value = 0;
    nodes.time.textContent = "0:00 / 0:00";
    video.playbackRate = 1;
    updateControls();
  }

  video.addEventListener("loadedmetadata", () => {
    if (media?.kind === "video" && media.src === video.currentSrc) completeMedia(video.videoWidth, video.videoHeight, video.duration);
  });
  image.addEventListener("load", () => {
    if (media?.kind === "image" && media.src === image.currentSrc) completeMedia(image.naturalWidth, image.naturalHeight);
  });
  for (const element of [video, image]) {
    element.addEventListener("error", () => {
      if (element.src === media?.src) {
        status("이 파일을 열 수 없습니다. 브라우저에서 재생되는 형식인지 확인해 주세요.");
      }
    });
  }
  for (const event of ["timeupdate", "seeking", "seeked", "play", "pause", "ended"]) video.addEventListener(event, syncPlayback);
  video.addEventListener("play", () => {
    if (!actions["preview-play"].hidden && document.activeElement === actions["preview-play"]) actions.play.focus({preventScroll: true});
    actions["preview-play"].hidden = true;
  });
  seek.addEventListener("input", () => jump(Number(seek.value)));
  nodes.speed.addEventListener("change", () => { video.playbackRate = Number(nodes.speed.value); });

  async function playPause() {
    if (!media?.duration) return;
    if (!video.paused && !video.ended) video.pause();
    else {
      try { await video.play(); } catch { status("영상을 재생하지 못했습니다. 파일을 다시 열어 주세요."); }
    }
  }
  actions.play.addEventListener("click", playPause);
  actions["preview-play"].addEventListener("click", playPause);
  actions.back.addEventListener("click", () => { video.pause(); jump(video.currentTime - 0.1); });
  actions.forward.addEventListener("click", () => { video.pause(); jump(video.currentTime + 0.1); });
  actions.loop.addEventListener("click", () => {
    video.loop = !video.loop;
    actions.loop.setAttribute("aria-pressed", String(video.loop));
  });
  actions["zoom-in"].addEventListener("click", () => changeZoom(zoom + 0.25));
  actions["zoom-out"].addEventListener("click", () => changeZoom(zoom - 0.25));
  actions.reset.addEventListener("click", () => { x = y = 0; changeZoom(1); });
  actions.undo.addEventListener("click", () => {
    drawings.pop()?.node.remove();
    updateControls();
  });
  for (const button of tools) {
    button.addEventListener("click", () => {
      chooseTool(button.dataset.tool);
      if (tool !== "pan") {
        if (document.activeElement === actions["preview-play"]) button.focus();
        actions["preview-play"].hidden = true;
        if (tool === "text") nodes["annotation-text"].focus({preventScroll: true});
      }
    });
  }
  nodes["show-boxes"].addEventListener("change", e => { boxes.toggleAttribute("hidden", !e.target.checked); });
  nodes["show-heat"].addEventListener("change", e => { heat.toggleAttribute("hidden", !e.target.checked); updateControls(); });
  nodes["heat-opacity"].addEventListener("input", e => { heat.setAttribute("opacity", Number(e.target.value) / 100); });
  heat.setAttribute("opacity", Number(nodes["heat-opacity"].value) / 100);

  actions["media-picker"].addEventListener("click", () => nodes["media-file"].click());
  actions["result-picker"].addEventListener("click", () => nodes["result-file"].click());
  nodes["media-file"].addEventListener("change", e => {
    if (e.target.files[0]) switchMedia(e.target.files[0]);
    e.target.value = "";
  });
  nodes["result-file"].addEventListener("change", async e => {
    const file = e.target.files[0], currentLoad = loadId;
    e.target.value = "";
    if (!file || !media?.width) return;
    const currentResult = ++resultId;
    status();
    if (file.size > 524288) return status("512KB 이하의 결과 JSON을 선택해 주세요.");
    try {
      let data;
      try { data = JSON.parse(await file.text()); } catch { throw new Error("올바른 JSON 파일을 선택해 주세요."); }
      if (currentLoad !== loadId || currentResult !== resultId) return;
      setFindings(parseResult(data, media));
      status("결과 파일을 불러왔습니다.");
    } catch (error) {
      if (currentLoad === loadId && currentResult === resultId) status(error.message);
    }
  });
  actions.sample.addEventListener("click", () => switchMedia());

  function point(event) {
    const rect = layer.getBoundingClientRect();
    return {x: (event.clientX - rect.left) * media.width / rect.width,
      y: (event.clientY - rect.top) * media.height / rect.height};
  }

  function annotation(tag, attrs, content) {
    return svg(tag, {fill: "none", stroke: "#83dbff", "stroke-width": 2,
      "vector-effect": "non-scaling-stroke", ...attrs}, content);
  }

  stage.addEventListener("pointerdown", event => {
    if (!media?.width || gesture || event.button !== 0 || event.target.closest("button")) return;
    if (tool === "pan") {
      gesture = {id: event.pointerId, tool, clientX: event.clientX, clientY: event.clientY, x, y};
    } else {
      const p = point(event);
      if (p.x < 0 || p.x > media.width || p.y < 0 || p.y > media.height) return;
      if (drawings.length >= 100) return status("주석이 100개 있습니다. 실행 취소 후 새 주석을 추가해 주세요.");
      video.pause();
      const at = media.kind === "video" ? video.currentTime : 0;
      if (tool === "text") {
        const value = nodes["annotation-text"].value.trim();
        if (!value) { nodes["annotation-text"].focus(); return; }
        const textSize = Math.min(media.width, media.height) * 0.043;
        const node = annotation("text", {x: p.x, y: clamp(p.y, textSize, media.height), fill: "#c4f0ff",
          stroke: "#121b23", "paint-order": "stroke", "font-size": textSize}, value);
        notes.append(node);
        drawings.push({node, at});
        updateControls();
        return;
      }
      gesture = {id: event.pointerId, tool, p, at, changed: false};
      gesture.node = tool === "box" ? annotation("rect", {x: p.x, y: p.y, width: 0, height: 0})
        : annotation("polyline", {"stroke-linecap": "round", "stroke-linejoin": "round"});
      gesture.points = [p.x + "," + p.y];
      notes.append(gesture.node);
    }
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", event => {
    const g = gesture;
    if (!g || g.id !== event.pointerId) return;
    if (g.tool === "pan") {
      x = g.x + event.clientX - g.clientX;
      y = g.y + event.clientY - g.clientY;
      layout();
      return;
    }
    const p = point(event);
    p.x = clamp(p.x, 0, media.width);
    p.y = clamp(p.y, 0, media.height);
    g.changed = true;
    if (g.tool === "box") {
      g.node.setAttribute("x", Math.min(g.p.x, p.x));
      g.node.setAttribute("y", Math.min(g.p.y, p.y));
      g.node.setAttribute("width", Math.abs(g.p.x - p.x));
      g.node.setAttribute("height", Math.abs(g.p.y - p.y));
    } else if (g.points.length < 1000) {
      g.points.push(p.x + "," + p.y);
      g.node.setAttribute("points", g.points.join(" "));
    }
  });
  function endGesture(event) {
    const g = gesture;
    if (!g || g.id !== event.pointerId) return;
    gesture = null;
    if (!g.node) return;
    if (event.type === "pointerup" && g.changed) {
      drawings.push({node: g.node, at: g.at});
      updateControls();
      drawFrame();
    } else {
      g.node.remove();
    }
  }
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) stage.addEventListener(event, endGesture);
  stage.addEventListener("keydown", event => {
    if (event.target !== stage || tool !== "pan" || zoom <= 1) return;
    const shift = {ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24]}[event.key];
    if (!shift) return;
    event.preventDefault();
    x += shift[0];
    y += shift[1];
    layout();
  });

  const player = root.querySelector(".angio-player");
  if (document.fullscreenEnabled && player.requestFullscreen) {
    actions.fullscreen.hidden = false;
    actions.fullscreen.addEventListener("click", async () => {
      try {
        if (document.fullscreenElement === player) await document.exitFullscreen();
        else await player.requestFullscreen();
      } catch { status("브라우저에서 전체화면을 열 수 없습니다."); }
    });
    document.addEventListener("fullscreenchange", () => {
      actions.fullscreen.textContent = document.fullscreenElement === player ? "전체화면 닫기" : "전체화면";
    });
  }
  new ResizeObserver(layout).observe(stage);
  switchMedia();
})();
