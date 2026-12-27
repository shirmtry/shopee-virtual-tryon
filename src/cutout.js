/**
 * Smart client-side garment background remover tailored for Shopee product photos
 * (solid white / off-white / studio backdrops).
 * Uses corner-seeded BFS flood fill + soft edge alpha feathering + auto-crop.
 */
export function removeBackgroundAndTrim(sourceImg, threshold = 38, enableCutout = true) {
  const maxDim = 760;
  const scale = Math.min(1, maxDim / Math.max(sourceImg.naturalWidth || sourceImg.width, sourceImg.naturalHeight || sourceImg.height));
  const w = Math.max(1, Math.round((sourceImg.naturalWidth || sourceImg.width) * scale));
  const h = Math.max(1, Math.round((sourceImg.naturalHeight || sourceImg.height) * scale));

  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(sourceImg, 0, 0, w, h);

  if (!enableCutout || threshold <= 0) {
    return c;
  }

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Estimate background color from 4 corners
  const corners = [
    [0, 0],
    [w - 1, 0],
    [0, h - 1],
    [w - 1, h - 1]
  ];
  let br = 0, bg = 0, bb = 0;
  for (const [cx, cy] of corners) {
    const idx = (cy * w + cx) * 4;
    br += data[idx];
    bg += data[idx + 1];
    bb += data[idx + 2];
  }
  br /= 4;
  bg /= 4;
  bb /= 4;

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tol = threshold * 1.45;
  const softTol = tol + 24;

  function colorDist(idx) {
    const dr = data[idx] - br;
    const dg = data[idx + 1] - bg;
    const db = data[idx + 2] - bb;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  }

  function push(x, y) {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const p = y * w + x;
    if (visited[p]) return;
    const idx = p * 4;
    if (data[idx + 3] < 20 || colorDist(idx) <= tol) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  }

  // Seed along all 4 image edges
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }

  // BFS flood fill
  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    data[p * 4 + 3] = 0;

    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }

  // Soft edge feathering & bounds detection
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const idx = p * 4;
      const a = data[idx + 3];
      if (a > 0) {
        // Feather pixels adjacent to transparent background
        const d = colorDist(idx);
        const nearBg =
          (x > 0 && visited[p - 1]) ||
          (x < w - 1 && visited[p + 1]) ||
          (y > 0 && visited[p - w]) ||
          (y < h - 1 && visited[p + w]);
        if (nearBg && d < softTol) {
          const factor = Math.max(0, (d - tol * 0.65) / (softTol - tol * 0.65));
          data[idx + 3] = Math.round(a * factor);
        }
        if (data[idx + 3] > 25) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  if (maxX <= minX || maxY <= minY) return c;

  const pad = 6;
  const cx = Math.max(0, minX - pad);
  const cy = Math.max(0, minY - pad);
  const cw = Math.min(w - cx, maxX - minX + pad * 2);
  const ch = Math.min(h - cy, maxY - minY + pad * 2);

  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  out.getContext('2d').drawImage(c, cx, cy, cw, ch, 0, 0, cw, ch);
  return out;
}
