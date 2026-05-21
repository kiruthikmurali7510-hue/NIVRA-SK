const shirtColors = [
  { name: "White", value: "#f8fafc" },
  { name: "Graphite", value: "#2f3542" },
  { name: "Ocean", value: "#2563eb" },
  { name: "Coral", value: "#f9735b" },
  { name: "Mint", value: "#7dd3bc" }
];

const printAreas = {
  front: { x: 214, y: 205, w: 350, h: 490 },
  back: { x: 218, y: 185, w: 342, h: 520 }
};

const state = {
  shirtColor: shirtColors[0].value,
  activeSide: "front",
  selectedId: { front: null, back: null },
  layers: { front: [], back: [] }
};

const els = {
  stage: document.getElementById("shirtStage"),
  printArea: document.getElementById("printArea"),
  sideTabs: document.querySelectorAll(".side-tab"),
  colorSwatches: document.getElementById("colorSwatches"),
  styleSelect: document.getElementById("styleSelect"),
  sizeSelect: document.getElementById("sizeSelect"),
  addTextBtn: document.getElementById("addTextBtn"),
  addBadgeBtn: document.getElementById("addBadgeBtn"),
  addBoltBtn: document.getElementById("addBoltBtn"),
  uploadInput: document.getElementById("uploadInput"),
  textInput: document.getElementById("textInput"),
  fontSelect: document.getElementById("fontSelect"),
  layerColor: document.getElementById("layerColor"),
  scaleRange: document.getElementById("scaleRange"),
  rotateRange: document.getElementById("rotateRange"),
  duplicateBtn: document.getElementById("duplicateBtn"),
  deleteBtn: document.getElementById("deleteBtn"),
  saveBtn: document.getElementById("saveBtn"),
  loadBtn: document.getElementById("loadBtn"),
  exportBtn: document.getElementById("exportBtn"),
  qtyInput: document.getElementById("qtyInput"),
  productSummary: document.getElementById("productSummary"),
  layerCount: document.getElementById("layerCount"),
  priceTotal: document.getElementById("priceTotal"),
  basePrice: document.getElementById("basePrice"),
  layerPrice: document.getElementById("layerPrice"),
  uploadPrice: document.getElementById("uploadPrice"),
  canvas: document.getElementById("exportCanvas")
};

function id() {
  return `layer-${Date.now()}-${Math.round(Math.random() * 1000)}`;
}

function money(value) {
  return `$${value.toFixed(2)}`;
}

function activeLayers() {
  return state.layers[state.activeSide];
}

function allLayers() {
  return [...state.layers.front, ...state.layers.back];
}

function selectedLayer() {
  return activeLayers().find((layer) => layer.id === state.selectedId[state.activeSide]);
}

function initSwatches() {
  els.colorSwatches.innerHTML = "";
  shirtColors.forEach((color) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "swatch";
    button.title = color.name;
    button.style.background = color.value;
    button.setAttribute("aria-label", color.name);
    button.setAttribute("aria-pressed", color.value === state.shirtColor);
    button.addEventListener("click", () => {
      state.shirtColor = color.value;
      render();
    });
    els.colorSwatches.appendChild(button);
  });
}

function createTextLayer() {
  const layer = {
    id: id(),
    type: "text",
    text: "OPEN TSHIRTS",
    color: "#111827",
    font: "Inter, Arial, sans-serif",
    x: 50,
    y: 35,
    scale: 1,
    rotate: 0
  };
  activeLayers().push(layer);
  state.selectedId[state.activeSide] = layer.id;
  render();
}

function createShapeLayer(kind) {
  const layer = {
    id: id(),
    type: "shape",
    kind,
    color: kind === "badge" ? "#0f766e" : "#f59e0b",
    x: kind === "badge" ? 50 : 63,
    y: kind === "badge" ? 50 : 42,
    scale: kind === "badge" ? 1.15 : .9,
    rotate: kind === "badge" ? 0 : -10
  };
  activeLayers().push(layer);
  state.selectedId[state.activeSide] = layer.id;
  render();
}

function createImageLayer(src) {
  const layer = {
    id: id(),
    type: "image",
    src,
    x: 50,
    y: 50,
    scale: 1,
    rotate: 0
  };
  activeLayers().push(layer);
  state.selectedId[state.activeSide] = layer.id;
  render();
}

function layerMarkup(layer) {
  if (layer.type === "text") {
    return document.createTextNode(layer.text);
  }
  if (layer.type === "image") {
    const img = document.createElement("img");
    img.src = layer.src;
    img.alt = "";
    return img;
  }
  const wrap = document.createElement("span");
  wrap.innerHTML = layer.kind === "badge"
    ? '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43" fill="currentColor"/><circle cx="50" cy="50" r="26" fill="white" opacity=".92"/></svg>'
    : '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M54 5 16 56h30l-7 39 45-58H55z" fill="currentColor"/></svg>';
  return wrap;
}

function renderLayer(layer) {
  const node = document.createElement("div");
  node.className = `design-layer ${layer.type}`;
  node.dataset.id = layer.id;
  if (layer.id === state.selectedId[state.activeSide]) node.classList.add("selected");
  applyLayerTransform(node, layer);
  if (layer.color) node.style.setProperty("--layer-color", layer.color);
  if (layer.font) node.style.fontFamily = layer.font;
  node.appendChild(layerMarkup(layer));
  node.addEventListener("pointerdown", startDrag);
  node.addEventListener("click", (event) => {
    event.stopPropagation();
    state.selectedId[state.activeSide] = layer.id;
    render();
  });
  return node;
}

function render() {
  document.documentElement.style.setProperty("--shirt-color", state.shirtColor);
  els.stage.dataset.side = state.activeSide;
  initSwatches();
  syncSideTabs();
  els.printArea.innerHTML = "";
  activeLayers().forEach((layer) => els.printArea.appendChild(renderLayer(layer)));
  syncControls();
  updateSummary();
}

function applyLayerTransform(node, layer) {
  node.style.left = `${layer.x}%`;
  node.style.top = `${layer.y}%`;
  node.style.transform = `translate(-50%, -50%) rotate(${layer.rotate}deg) scale(${layer.scale})`;
}

function syncSelectedNode() {
  els.printArea.querySelectorAll(".design-layer").forEach((node) => {
    node.classList.toggle("selected", node.dataset.id === state.selectedId[state.activeSide]);
  });
}

function syncSideTabs() {
  els.sideTabs.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.side === state.activeSide));
  });
}

function syncControls() {
  const layer = selectedLayer();
  const hasLayer = Boolean(layer);
  document.getElementById("selectionTools").style.opacity = hasLayer ? "1" : ".55";
  els.textInput.disabled = !hasLayer || layer.type !== "text";
  els.fontSelect.disabled = !hasLayer || layer.type !== "text";
  els.layerColor.disabled = !hasLayer || layer.type === "image";
  els.scaleRange.disabled = !hasLayer;
  els.rotateRange.disabled = !hasLayer;
  els.duplicateBtn.disabled = !hasLayer;
  els.deleteBtn.disabled = !hasLayer;
  if (!layer) return;
  els.textInput.value = layer.text || "";
  els.fontSelect.value = layer.font || els.fontSelect.options[0].value;
  els.layerColor.value = layer.color || "#111827";
  els.scaleRange.value = Math.round(layer.scale * 100);
  els.rotateRange.value = layer.rotate;
}

function updateSummary() {
  const layers = allLayers();
  const uploads = layers.filter((layer) => layer.type === "image").length;
  const layerFee = layers.length * 3;
  const uploadFee = uploads * 4;
  const base = 18;
  const qty = Math.max(1, Number(els.qtyInput.value) || 1);
  const currentCount = activeLayers().length;
  els.productSummary.textContent = `${els.styleSelect.value} · ${els.sizeSelect.value}`;
  els.layerCount.textContent = `${state.activeSide} side · ${currentCount} ${currentCount === 1 ? "layer" : "layers"}`;
  els.basePrice.textContent = money(base);
  els.layerPrice.textContent = money(layerFee);
  els.uploadPrice.textContent = money(uploadFee);
  els.priceTotal.textContent = money((base + layerFee + uploadFee) * qty);
}

function updateSelected(patch) {
  const layer = selectedLayer();
  if (!layer) return;
  Object.assign(layer, patch);
  render();
}

function startDrag(event) {
  event.preventDefault();
  event.stopPropagation();

  const layer = activeLayers().find((item) => item.id === event.currentTarget.dataset.id);
  if (!layer) return;

  const node = event.currentTarget;
  state.selectedId[state.activeSide] = layer.id;
  syncSelectedNode();
  syncControls();

  const bounds = els.printArea.getBoundingClientRect();
  const pointerOffsetX = event.clientX - (bounds.left + (layer.x / 100) * bounds.width);
  const pointerOffsetY = event.clientY - (bounds.top + (layer.y / 100) * bounds.height);
  let nextPoint = { x: layer.x, y: layer.y };
  let frame = null;

  node.classList.add("dragging");

  function clamp(value) {
    return Math.max(0, Math.min(100, value));
  }

  function paint() {
    layer.x = nextPoint.x;
    layer.y = nextPoint.y;
    applyLayerTransform(node, layer);
    frame = null;
  }

  function move(pointerEvent) {
    pointerEvent.preventDefault();
    const x = ((pointerEvent.clientX - pointerOffsetX - bounds.left) / bounds.width) * 100;
    const y = ((pointerEvent.clientY - pointerOffsetY - bounds.top) / bounds.height) * 100;
    nextPoint = { x: clamp(x), y: clamp(y) };
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function stopDrag() {
    if (frame) {
      cancelAnimationFrame(frame);
      paint();
    }
    node.classList.remove("dragging");
    node.removeEventListener("pointermove", move);
    node.removeEventListener("pointerup", stopDrag);
    node.removeEventListener("pointercancel", stopDrag);
    if (node.hasPointerCapture(event.pointerId)) {
      node.releasePointerCapture(event.pointerId);
    }
  }

  node.setPointerCapture(event.pointerId);
  node.addEventListener("pointermove", move);
  node.addEventListener("pointerup", stopDrag, { once: true });
  node.addEventListener("pointercancel", stopDrag, { once: true });
}

function duplicateSelected() {
  const layer = selectedLayer();
  if (!layer) return;
  const copy = { ...layer, id: id(), x: Math.min(96, layer.x + 7), y: Math.min(96, layer.y + 7) };
  activeLayers().push(copy);
  state.selectedId[state.activeSide] = copy.id;
  render();
}

function deleteSelected() {
  state.layers[state.activeSide] = activeLayers().filter((layer) => layer.id !== state.selectedId[state.activeSide]);
  state.selectedId[state.activeSide] = activeLayers()[0]?.id || null;
  render();
}

function saveDesign() {
  localStorage.setItem("opentshirts-customizer", JSON.stringify({
    shirtColor: state.shirtColor,
    layers: state.layers,
    activeSide: state.activeSide,
    style: els.styleSelect.value,
    size: els.sizeSelect.value,
    qty: els.qtyInput.value
  }));
  els.saveBtn.textContent = "Saved";
  setTimeout(() => {
    els.saveBtn.textContent = "Save";
  }, 1000);
}

function loadDesign() {
  const saved = localStorage.getItem("opentshirts-customizer");
  if (!saved) return;
  const data = JSON.parse(saved);
  state.shirtColor = data.shirtColor || state.shirtColor;
  if (Array.isArray(data.layers)) {
    state.layers = { front: data.layers, back: [] };
  } else {
    state.layers = {
      front: data.layers?.front || [],
      back: data.layers?.back || []
    };
  }
  state.activeSide = data.activeSide === "back" ? "back" : "front";
  state.selectedId = {
    front: state.layers.front[0]?.id || null,
    back: state.layers.back[0]?.id || null
  };
  els.styleSelect.value = data.style || els.styleSelect.value;
  els.sizeSelect.value = data.size || els.sizeSelect.value;
  els.qtyInput.value = data.qty || 1;
  render();
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawShape(ctx, layer, cx, cy, size) {
  ctx.fillStyle = layer.color;
  ctx.beginPath();
  if (layer.kind === "badge") {
    ctx.arc(cx, cy, size * .42, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = .92;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, size * .25, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }
  const points = [
    [0.08, -0.5], [-0.32, 0.06], [-0.02, 0.06],
    [-0.12, 0.5], [0.38, -0.14], [0.06, -0.14]
  ];
  points.forEach(([x, y], index) => {
    const px = cx + x * size;
    const py = cy + y * size;
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fill();
}

function drawBackDetails(ctx) {
  ctx.save();

  const sideLeft = ctx.createLinearGradient(150, 0, 245, 0);
  sideLeft.addColorStop(0, "rgba(72,82,92,.18)");
  sideLeft.addColorStop(1, "rgba(72,82,92,0)");
  ctx.fillStyle = sideLeft;
  ctx.fillRect(150, 340, 95, 440);

  const sideRight = ctx.createLinearGradient(628, 0, 535, 0);
  sideRight.addColorStop(0, "rgba(72,82,92,.16)");
  sideRight.addColorStop(1, "rgba(72,82,92,0)");
  ctx.fillStyle = sideRight;
  ctx.fillRect(535, 340, 95, 440);

  ctx.fillStyle = state.shirtColor;
  ctx.beginPath();
  ctx.ellipse(389, 111, 148, 60, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = .2;
  ctx.strokeStyle = "#737d87";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(389, 79, 128, 28, 0, 0.08 * Math.PI, 0.92 * Math.PI);
  ctx.stroke();

  ctx.globalAlpha = .16;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(142, 160);
  ctx.bezierCurveTo(245, 196, 533, 196, 636, 160);
  ctx.stroke();

  ctx.globalAlpha = .14;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(145, 315);
  ctx.quadraticCurveTo(92, 350, 42, 315);
  ctx.moveTo(633, 315);
  ctx.quadraticCurveTo(686, 350, 736, 315);
  ctx.stroke();

  ctx.globalAlpha = .12;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(218, 854);
  ctx.bezierCurveTo(300, 872, 478, 872, 560, 854);
  ctx.stroke();

  ctx.restore();
}

async function exportPng() {
  const ctx = els.canvas.getContext("2d");
  const fill = await loadImage("../image/data/products/default_fill.png");
  const shade = await loadImage("../image/data/products/default_shade.png");
  ctx.clearRect(0, 0, els.canvas.width, els.canvas.height);

  ctx.save();
  ctx.drawImage(fill, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = state.shirtColor;
  ctx.fillRect(0, 0, els.canvas.width, els.canvas.height);
  ctx.restore();

  if (state.activeSide === "back") {
    drawBackDetails(ctx);
  }

  const area = printAreas[state.activeSide];
  for (const layer of activeLayers()) {
    const cx = area.x + (layer.x / 100) * area.w;
    const cy = area.y + (layer.y / 100) * area.h;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((layer.rotate * Math.PI) / 180);
    ctx.scale(layer.scale, layer.scale);
    if (layer.type === "text") {
      ctx.fillStyle = layer.color;
      ctx.font = `900 42px ${layer.font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(layer.text, 0, 0);
    } else if (layer.type === "shape") {
      drawShape(ctx, layer, 0, 0, 120);
    } else if (layer.type === "image") {
      const img = await loadImage(layer.src);
      const max = 145;
      const ratio = Math.min(max / img.width, max / img.height, 1);
      const w = img.width * ratio;
      const h = img.height * ratio;
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
    }
    ctx.restore();
  }

  ctx.globalAlpha = .55;
  ctx.globalCompositeOperation = "multiply";
  if (state.activeSide === "back") {
    ctx.save();
    ctx.translate(els.canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(shade, 0, 0);
    ctx.restore();
  } else {
    ctx.drawImage(shade, 0, 0);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";

  const link = document.createElement("a");
  link.download = `opentshirts-${state.activeSide}-design.png`;
  link.href = els.canvas.toDataURL("image/png");
  link.click();
}

function changeSide(side) {
  if (!state.layers[side]) return;
  state.activeSide = side;
  render();
}

els.addTextBtn.addEventListener("click", createTextLayer);
els.addBadgeBtn.addEventListener("click", () => createShapeLayer("badge"));
els.addBoltBtn.addEventListener("click", () => createShapeLayer("bolt"));
els.sideTabs.forEach((button) => {
  button.addEventListener("click", () => changeSide(button.dataset.side));
});
els.uploadInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => createImageLayer(reader.result);
  reader.readAsDataURL(file);
  event.target.value = "";
});
els.textInput.addEventListener("input", () => updateSelected({ text: els.textInput.value || " " }));
els.fontSelect.addEventListener("change", () => updateSelected({ font: els.fontSelect.value }));
els.layerColor.addEventListener("input", () => updateSelected({ color: els.layerColor.value }));
els.scaleRange.addEventListener("input", () => updateSelected({ scale: Number(els.scaleRange.value) / 100 }));
els.rotateRange.addEventListener("input", () => updateSelected({ rotate: Number(els.rotateRange.value) }));
els.duplicateBtn.addEventListener("click", duplicateSelected);
els.deleteBtn.addEventListener("click", deleteSelected);
els.saveBtn.addEventListener("click", saveDesign);
els.loadBtn.addEventListener("click", loadDesign);
els.exportBtn.addEventListener("click", exportPng);
els.styleSelect.addEventListener("change", updateSummary);
els.sizeSelect.addEventListener("change", updateSummary);
els.qtyInput.addEventListener("input", updateSummary);
els.printArea.addEventListener("click", () => {
  state.selectedId[state.activeSide] = null;
  render();
});

createTextLayer();
