import './style.css';
import { PoseLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { removeBackgroundAndTrim } from './cutout.js';
import { createDemoModelDataUrl, createSampleWardrobe } from './sampleItems.js';

// ---------- DOM ----------
const canvas = document.getElementById('stage-canvas');
const ctx = canvas.getContext('2d');
const shell = document.getElementById('canvas-shell');
const video = document.getElementById('webcam');
const compareDivider = document.getElementById('compare-divider');
const stageStatus = document.getElementById('stage-status');
const toastEl = document.getElementById('toast');

const inputPerson = document.getElementById('input-person');
const inputGarment = document.getElementById('input-garment');
const btnCamera = document.getElementById('btn-camera');
const btnDemoPerson = document.getElementById('btn-demo-person');
const btnAddWardrobe = document.getElementById('btn-add-wardrobe');
const btnAutofit = document.getElementById('btn-autofit');
const btnCompare = document.getElementById('btn-compare');
const btnFlip = document.getElementById('btn-flip');
const btnResetGarment = document.getElementById('btn-reset-garment');
const btnExport = document.getElementById('btn-export');

const garmentNameInput = document.getElementById('garment-name');
const garmentUrlInput = document.getElementById('garment-url');
const priceBankInput = document.getElementById('price-bank');
const priceCodInput = document.getElementById('price-cod');
const wardrobeListEl = document.getElementById('wardrobe-list');
const wardrobeCountEl = document.getElementById('wardrobe-count');
const totalSavedEl = document.getElementById('total-saved');

const ctrlScale = document.getElementById('ctrl-scale');
const ctrlStretchY = document.getElementById('ctrl-stretch-y');
const ctrlRotate = document.getElementById('ctrl-rotate');
const ctrlCutout = document.getElementById('ctrl-cutout');
const ctrlAutocut = document.getElementById('ctrl-autocut');
const ctrlBright = document.getElementById('ctrl-bright');
const ctrlOpacity = document.getElementById('ctrl-opacity');

const valScale = document.getElementById('val-scale');
const valStretchY = document.getElementById('val-stretch-y');
const valRotate = document.getElementById('val-rotate');
const valCutout = document.getElementById('val-cutout');
const valBright = document.getElementById('val-bright');
const valOpacity = document.getElementById('val-opacity');

const activeNameEl = document.getElementById('active-name');
const activePriceInfoEl = document.getElementById('active-price-info');
const activeShopeeLinkEl = document.getElementById('active-shopee-link');

// ---------- State ----------
let poseLandmarker = null;
let cameraStream = null;
let cameraActive = false;

let personImg = new Image();
let pendingGarmentRaw = null;
let garmentRawImg = null;
let garmentCutCanvas = null;

const wardrobe = createSampleWardrobe();
let activeItemId = wardrobe[0].id;

const transform = {
  x: 0.5, // normalized 0..1 on canvas width
  y: 0.45, // normalized 0..1 on canvas height
  scale: 1.08,
  stretchY: 1.0,
  rotateDeg: 0,
  flipX: false,
  brightness: 100,
  opacity: 0.96,
  cutoutThreshold: 38,
  autoCut: true
};

let compareMode = false;
let compareSplit = 0.5;
let dragMode = null; // 'garment' | 'divider'
let dragOffsetX = 0;
let dragOffsetY = 0;

// ---------- Helpers ----------
let toastTimer = null;
function showToast(msg, ms = 3000) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  if (ms > 0) toastTimer = setTimeout(() => toastEl.classList.add('hidden'), ms);
}

function fmtVnd(n) {
  if (!n || Number.isNaN(n)) return '0đ';
  return Number(n).toLocaleString('vi-VN') + 'đ';
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function getActiveItem() {
  return wardrobe.find((it) => it.id === activeItemId) || wardrobe[0];
}

function resizeCanvas() {
  const rect = shell.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(300, Math.round(rect.width * dpr));
  canvas.height = Math.max(300, Math.round(rect.height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function updateGarmentCutout() {
  if (!garmentRawImg) return;
  garmentCutCanvas = removeBackgroundAndTrim(garmentRawImg, transform.cutoutThreshold, transform.autoCut);
}

// ---------- Wardrobe & Savings ----------
function renderWardrobe() {
  wardrobeListEl.innerHTML = '';
  wardrobeCountEl.textContent = `${wardrobe.length} món`;

  let totalSaved = 0;
  for (const item of wardrobe) {
    if (item.verdict === 'buy' && item.priceCod > item.priceBank && item.priceBank > 0) {
      totalSaved += item.priceCod - item.priceBank;
    }

    const row = document.createElement('div');
    row.className = 'wardrobe-item' + (item.id === activeItemId ? ' active' : '');
    const saved = Math.max(0, (item.priceCod || 0) - (item.priceBank || 0));
    const badge = item.verdict === 'buy' ? '✅' : item.verdict === 'skip' ? '❌' : '🤔';

    row.innerHTML = `
      <img class="wardrobe-thumb" src="${item.src}" alt="" />
      <div class="wardrobe-meta">
        <strong>${item.name}</strong>
        <span>Bank ${fmtVnd(item.priceBank)}${saved > 0 ? ` · Lợi ${fmtVnd(saved)}` : ''}</span>
      </div>
      <span class="verdict-dot">${badge}</span>
    `;
    row.addEventListener('click', () => selectItem(item.id));
    wardrobeListEl.appendChild(row);
  }

  totalSavedEl.textContent = fmtVnd(totalSaved);
  updateActiveCard();
}

function updateActiveCard() {
  const item = getActiveItem();
  if (!item) return;
  activeNameEl.textContent = item.name;
  const saved = Math.max(0, (item.priceCod || 0) - (item.priceBank || 0));
  activePriceInfoEl.innerHTML = `Bank trước: <strong>${fmtVnd(item.priceBank)}</strong> · COD: ${fmtVnd(item.priceCod)}${saved > 0 ? `<br/>Rẻ hơn: <strong style="color:#1d4e3e">${fmtVnd(saved)}</strong>` : ''}`;

  document.querySelectorAll('.verdict-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.verdict === item.verdict);
  });

  if (item.url && item.url.startsWith('http')) {
    activeShopeeLinkEl.href = item.url;
    activeShopeeLinkEl.classList.remove('hidden');
  } else {
    activeShopeeLinkEl.classList.add('hidden');
  }
}

async function selectItem(id) {
  activeItemId = id;
  const item = getActiveItem();
  if (!item) return;
  garmentRawImg = await loadImage(item.src);
  transform.scale = (item.defaultScale || 105) / 100;
  ctrlScale.value = Math.round(transform.scale * 100);
  valScale.textContent = `${ctrlScale.value}%`;
  updateGarmentCutout();
  renderWardrobe();
}

// ---------- MediaPipe Pose Auto-Fit ----------
async function ensurePoseModel() {
  if (poseLandmarker) return true;
  showToast('Đang tải AI bắt dáng cơ thể (MediaPipe Pose)...', 0);
  try {
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
    );
    poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
        delegate: 'GPU'
      },
      runningMode: 'IMAGE',
      numPoses: 1
    });
    showToast('AI bắt dáng sẵn sàng!', 2200);
    return true;
  } catch (err) {
    console.error('Pose error:', err);
    showToast('Không tải được AI Pose (kéo thả tay vẫn dùng ngon!).', 3600);
    return false;
  }
}

function getStageDrawRect(srcW, srcH, viewW, viewH) {
  const ratio = Math.min(viewW / srcW, viewH / srcH);
  const drawW = srcW * ratio;
  const drawH = srcH * ratio;
  return {
    x: (viewW - drawW) / 2,
    y: (viewH - drawH) / 2,
    w: drawW,
    h: drawH
  };
}

async function autoFitToBody() {
  if (cameraActive && video.readyState >= 2) {
    // Snapshot current frame to detect pose once
    const snap = document.createElement('canvas');
    snap.width = video.videoWidth;
    snap.height = video.videoHeight;
    const sCtx = snap.getContext('2d');
    sCtx.translate(snap.width, 0);
    sCtx.scale(-1, 1);
    sCtx.drawImage(video, 0, 0);
    const ok = await ensurePoseModel();
    if (!ok) return;
    const res = poseLandmarker.detect(snap);
    applyPoseLandmarks(res, snap.width, snap.height);
    return;
  }

  if (!personImg.complete || !personImg.naturalWidth) {
    showToast('Hãy tải ảnh toàn thân trước khi Auto-Fit.', 2500);
    return;
  }

  const ok = await ensurePoseModel();
  if (!ok) return;
  const res = poseLandmarker.detect(personImg);
  applyPoseLandmarks(res, personImg.naturalWidth, personImg.naturalHeight);
}

function applyPoseLandmarks(res, srcW, srcH) {
  if (!res?.landmarks?.length) {
    // Fallback centered torso fit
    transform.x = 0.5;
    transform.y = 0.46;
    transform.rotateDeg = 0;
    ctrlRotate.value = 0;
    valRotate.textContent = '0°';
    showToast('Chưa thấy rõ vai — đã căn giữa áo để bạn kéo chỉnh nhẹ!', 3000);
    return;
  }

  const lm = res.landmarks[0];
  const lShoulder = lm[11];
  const rShoulder = lm[12];
  const lHip = lm[23];
  const rHip = lm[24];

  const viewW = shell.clientWidth;
  const viewH = shell.clientHeight;
  const box = getStageDrawRect(srcW, srcH, viewW, viewH);

  const sx = ((lShoulder.x + rShoulder.x) / 2) * box.w + box.x;
  const sy = ((lShoulder.y + rShoulder.y) / 2) * box.h + box.y;
  const hx = ((lHip.x + rHip.x) / 2) * box.w + box.x;
  const hy = ((lHip.y + rHip.y) / 2) * box.h + box.y;

  const shoulderWidth = Math.hypot((rShoulder.x - lShoulder.x) * box.w, (rShoulder.y - lShoulder.y) * box.h);
  const angleRad = Math.atan2(lShoulder.y - rShoulder.y, lShoulder.x - rShoulder.x);
  let deg = (angleRad * 180) / Math.PI;
  if (deg > 90) deg -= 180;
  if (deg < -90) deg += 180;

  transform.x = (sx * 0.65 + hx * 0.35) / viewW;
  transform.y = (sy * 0.56 + hy * 0.44) / viewH;
  transform.rotateDeg = Math.max(-45, Math.min(45, Math.round(deg)));

  const targetW = shoulderWidth * 2.15;
  const baseGarmentW = Math.min(viewW, viewH) * 0.44;
  transform.scale = Math.max(0.35, Math.min(2.4, targetW / baseGarmentW));

  ctrlScale.value = Math.round(transform.scale * 100);
  valScale.textContent = `${ctrlScale.value}%`;
  ctrlRotate.value = transform.rotateDeg;
  valRotate.textContent = `${transform.rotateDeg}°`;
  showToast('AI đã tự động mặc & căn vai cho bạn!', 2500);
}

// ---------- Camera AR ----------
async function toggleCamera() {
  if (cameraActive) {
    if (cameraStream) cameraStream.getTracks().forEach((t) => t.stop());
    cameraStream = null;
    video.srcObject = null;
    cameraActive = false;
    btnCamera.textContent = 'Bật Camera AR';
    stageStatus.textContent = 'Chế độ kéo thả & Auto-Fit';
    return;
  }

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
      audio: false
    });
    video.srcObject = cameraStream;
    await video.play();
    cameraActive = true;
    btnCamera.textContent = 'Tắt Camera AR';
    stageStatus.textContent = 'Camera AR Live · Bấm Auto-Fit để căn vai';
    showToast('Camera đã bật! Đứng lùi ra 1 chút rồi bấm "AI Auto-Fit vào vai".', 3400);
  } catch (err) {
    showToast('Không mở được camera: ' + err.message, 4000);
  }
}

// ---------- Render Loop ----------
function drawFrame(targetCtx, viewW, viewH) {
  targetCtx.clearRect(0, 0, viewW, viewH);
  targetCtx.fillStyle = '#ece8e1';
  targetCtx.fillRect(0, 0, viewW, viewH);

  // 1) Draw base person photo or live webcam
  if (cameraActive && video.readyState >= 2) {
    const box = getStageDrawRect(video.videoWidth, video.videoHeight, viewW, viewH);
    targetCtx.save();
    targetCtx.translate(viewW, 0);
    targetCtx.scale(-1, 1);
    targetCtx.drawImage(video, viewW - box.x - box.w, box.y, box.w, box.h);
    targetCtx.restore();
  } else if (personImg.complete && personImg.naturalWidth > 0) {
    const box = getStageDrawRect(personImg.naturalWidth, personImg.naturalHeight, viewW, viewH);
    targetCtx.drawImage(personImg, box.x, box.y, box.w, box.h);
  }

  // 2) Draw garment overlay (clipped in Before/After compare mode)
  if (garmentCutCanvas) {
    targetCtx.save();
    if (compareMode) {
      const splitX = viewW * compareSplit;
      targetCtx.beginPath();
      targetCtx.rect(splitX, 0, viewW - splitX, viewH);
      targetCtx.clip();
    }

    const baseW = Math.min(viewW, viewH) * 0.44 * transform.scale;
    const aspect = garmentCutCanvas.height / garmentCutCanvas.width;
    const drawW = baseW;
    const drawH = baseW * aspect * transform.stretchY;

    const cx = transform.x * viewW;
    const cy = transform.y * viewH;

    targetCtx.translate(cx, cy);
    targetCtx.rotate((transform.rotateDeg * Math.PI) / 180);
    if (transform.flipX) targetCtx.scale(-1, 1);
    targetCtx.globalAlpha = transform.opacity;
    targetCtx.filter = `brightness(${transform.brightness}%)`;
    targetCtx.shadowColor = 'rgba(0,0,0,0.22)';
    targetCtx.shadowBlur = 18;
    targetCtx.shadowOffsetY = 8;

    targetCtx.drawImage(garmentCutCanvas, -drawW / 2, -drawH / 2, drawW, drawH);
    targetCtx.restore();
  }
}

function renderLoop() {
  const viewW = shell.clientWidth;
  const viewH = shell.clientHeight;
  drawFrame(ctx, viewW, viewH);
  requestAnimationFrame(renderLoop);
}

// ---------- Events ----------
inputPerson.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (cameraActive) await toggleCamera();
  const url = URL.createObjectURL(file);
  personImg = await loadImage(url);
  showToast('Đã tải ảnh của bạn! Bấm "AI Auto-Fit vào vai" để căn chuẩn.', 3000);
});

btnDemoPerson.addEventListener('click', async () => {
  if (cameraActive) await toggleCamera();
  personImg = await loadImage(createDemoModelDataUrl());
  transform.x = 0.5;
  transform.y = 0.45;
  transform.rotateDeg = 0;
});

inputGarment.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    pendingGarmentRaw = reader.result;
    garmentRawImg = await loadImage(pendingGarmentRaw);
    updateGarmentCutout();
    if (!garmentNameInput.value) {
      garmentNameInput.value = file.name.replace(/\.[^.]+$/, '');
    }
    showToast('Đã tách nền & mặc thử ngay! Nhập giá Shopee rồi bấm "Lưu vào tủ đồ".', 3200);
  };
  reader.readAsDataURL(file);
});

btnAddWardrobe.addEventListener('click', () => {
  const src = pendingGarmentRaw || getActiveItem()?.src;
  if (!src) return;
  const newItem = {
    id: 'item-' + Date.now(),
    name: garmentNameInput.value.trim() || 'Món đồ Shopee mới',
    url: garmentUrlInput.value.trim(),
    priceBank: Number(priceBankInput.value) || 0,
    priceCod: Number(priceCodInput.value) || 0,
    verdict: 'maybe',
    src,
    defaultScale: Math.round(transform.scale * 100)
  };
  wardrobe.unshift(newItem);
  activeItemId = newItem.id;
  pendingGarmentRaw = null;
  garmentNameInput.value = '';
  garmentUrlInput.value = '';
  priceBankInput.value = '';
  priceCodInput.value = '';
  renderWardrobe();
  showToast('Đã lưu vào tủ đồ so sánh!', 2400);
});

btnCamera.addEventListener('click', toggleCamera);
btnAutofit.addEventListener('click', autoFitToBody);

btnCompare.addEventListener('click', () => {
  compareMode = !compareMode;
  btnCompare.classList.toggle('active', compareMode);
  compareDivider.classList.toggle('hidden', !compareMode);
  compareDivider.style.left = `${compareSplit * 100}%`;
});

btnFlip.addEventListener('click', () => {
  transform.flipX = !transform.flipX;
});

btnResetGarment.addEventListener('click', () => {
  transform.x = 0.5;
  transform.y = 0.45;
  transform.scale = 1.05;
  transform.stretchY = 1.0;
  transform.rotateDeg = 0;
  transform.flipX = false;
  transform.brightness = 100;
  transform.opacity = 0.96;
  ctrlScale.value = 105; valScale.textContent = '105%';
  ctrlStretchY.value = 100; valStretchY.textContent = '100%';
  ctrlRotate.value = 0; valRotate.textContent = '0°';
  ctrlBright.value = 100; valBright.textContent = '100%';
  ctrlOpacity.value = 96; valOpacity.textContent = '96%';
});

btnExport.addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = `tryon-shopee-${Date.now()}.png`;
  a.click();
  showToast('Đã xuất ảnh thử đồ (.PNG)! Gửi bạn bè xin ý kiến trước khi chốt đơn nhé.', 3000);
});

// Sliders
ctrlScale.addEventListener('input', () => {
  transform.scale = Number(ctrlScale.value) / 100;
  valScale.textContent = `${ctrlScale.value}%`;
});
ctrlStretchY.addEventListener('input', () => {
  transform.stretchY = Number(ctrlStretchY.value) / 100;
  valStretchY.textContent = `${ctrlStretchY.value}%`;
});
ctrlRotate.addEventListener('input', () => {
  transform.rotateDeg = Number(ctrlRotate.value);
  valRotate.textContent = `${ctrlRotate.value}°`;
});
ctrlCutout.addEventListener('input', () => {
  transform.cutoutThreshold = Number(ctrlCutout.value);
  valCutout.textContent = ctrlCutout.value;
  updateGarmentCutout();
});
ctrlAutocut.addEventListener('change', () => {
  transform.autoCut = ctrlAutocut.checked;
  updateGarmentCutout();
});
ctrlBright.addEventListener('input', () => {
  transform.brightness = Number(ctrlBright.value);
  valBright.textContent = `${ctrlBright.value}%`;
});
ctrlOpacity.addEventListener('input', () => {
  transform.opacity = Number(ctrlOpacity.value) / 100;
  valOpacity.textContent = `${ctrlOpacity.value}%`;
});

// Verdict buttons
document.querySelectorAll('.verdict-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = getActiveItem();
    if (!item) return;
    item.verdict = btn.dataset.verdict;
    renderWardrobe();
  });
});

// Direct Pointer Dragging (garment & Before/After divider)
shell.addEventListener('pointerdown', (e) => {
  const rect = shell.getBoundingClientRect();
  const px = e.clientX - rect.left;
  const py = e.clientY - rect.top;

  if (compareMode && Math.abs(px - rect.width * compareSplit) < 26) {
    dragMode = 'divider';
  } else {
    dragMode = 'garment';
    dragOffsetX = px / rect.width - transform.x;
    dragOffsetY = py / rect.height - transform.y;
  }
  shell.setPointerCapture(e.pointerId);
});

shell.addEventListener('pointermove', (e) => {
  if (!dragMode) return;
  const rect = shell.getBoundingClientRect();
  const px = e.clientX - rect.left;
  const py = e.clientY - rect.top;

  if (dragMode === 'divider') {
    compareSplit = Math.max(0.05, Math.min(0.95, px / rect.width));
    compareDivider.style.left = `${compareSplit * 100}%`;
  } else if (dragMode === 'garment') {
    transform.x = px / rect.width - dragOffsetX;
    transform.y = py / rect.height - dragOffsetY;
  }
});

shell.addEventListener('pointerup', () => {
  dragMode = null;
});

shell.addEventListener('wheel', (e) => {
  e.preventDefault();
  const delta = e.deltaY > 0 ? -4 : 4;
  const next = Math.max(25, Math.min(260, Number(ctrlScale.value) + delta));
  ctrlScale.value = next;
  valScale.textContent = `${next}%`;
  transform.scale = next / 100;
}, { passive: false });

window.addEventListener('resize', resizeCanvas);

// ---------- Init ----------
(async function init() {
  resizeCanvas();
  personImg = await loadImage(createDemoModelDataUrl());
  await selectItem(wardrobe[0].id);
  renderLoop();
})();
