import { getSelectedObject, RATIO_MAP } from "./generator-state";

export const FONT_STACK =
  '"Segoe UI Variable", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

export function getAspect(ratioKey) {
  const ratio = RATIO_MAP[ratioKey] || RATIO_MAP["16:9"];
  return ratio.width / ratio.height;
}

export function getCanvasSize(frameWidth, frameHeight, ratioKey) {
  const aspect = getAspect(ratioKey);
  const availableWidth = Math.max(220, frameWidth - 44);
  const availableHeight = Math.max(220, frameHeight - 44);

  let width = availableWidth;
  let height = width / aspect;

  if (height > availableHeight) {
    height = availableHeight;
    width = height * aspect;
  }

  return {
    width: Math.floor(width),
    height: Math.floor(height)
  };
}

export function createRendererCaches() {
  if (typeof document === "undefined") {
    return null;
  }

  return {
    backgroundCache: document.createElement("canvas"),
    blurScratch: document.createElement("canvas"),
    measureCanvas: document.createElement("canvas")
  };
}

export function hitTest(source, x, y, width, height, measureCanvas) {
  const context = measureCanvas.getContext("2d");

  for (let index = source.texts.length - 1; index >= 0; index -= 1) {
    const item = source.texts[index];
    const bounds = measureTextBounds(context, item, width, height);

    if (
      x >= bounds.x &&
      x <= bounds.x + bounds.width &&
      y >= bounds.y &&
      y <= bounds.y + bounds.height
    ) {
      return { type: "text", id: item.id, item };
    }
  }

  for (let index = source.glassCards.length - 1; index >= 0; index -= 1) {
    const item = source.glassCards[index];
    const rect = cardRect(item, width, height);

    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
      return { type: "glassCard", id: item.id, item };
    }
  }

  for (let index = source.blobs.length - 1; index >= 0; index -= 1) {
    const item = source.blobs[index];
    const ellipse = blobRect(item, width, height);
    const normalizedX = (x - ellipse.cx) / (ellipse.rx || 1);
    const normalizedY = (y - ellipse.cy) / (ellipse.ry || 1);

    if (normalizedX * normalizedX + normalizedY * normalizedY <= 1) {
      return { type: "blob", id: item.id, item };
    }
  }

  return null;
}

export function renderScene(ctx, width, height, interactive, source, caches) {
  ctx.clearRect(0, 0, width, height);
  renderBackgroundCache(width, height, source, caches.backgroundCache);

  const radius = scaledValue(source.canvas.cornerRadius, width, height);

  ctx.save();
  roundedRectPath(ctx, 0, 0, width, height, radius);
  ctx.clip();
  ctx.drawImage(caches.backgroundCache, 0, 0, width, height);
  source.glassCards.forEach((card) => {
    drawGlassCard(ctx, card, width, height, source, caches);
  });
  source.texts.forEach((text) => {
    drawText(ctx, text, width, height, source);
  });
  ctx.restore();

  ctx.save();
  ctx.strokeStyle =
    source.canvas.theme === "dark"
      ? "rgba(255,255,255,0.12)"
      : "rgba(255,255,255,0.42)";
  ctx.lineWidth = 1;
  roundedRectPath(ctx, 0.5, 0.5, width - 1, height - 1, radius);
  ctx.stroke();
  ctx.restore();

  if (interactive) {
    drawSelection(ctx, width, height, source, caches.measureCanvas);
  }
}

export function measureTextBounds(ctx, text, width, height) {
  const lines = splitLines(text.content);
  const fontSize = scaledFont(text.size, height);
  const lineHeight = fontSize * 1.22;

  ctx.save();
  ctx.font = `600 ${fontSize}px ${FONT_STACK}`;

  let maxWidth = 0;
  lines.forEach((line) => {
    maxWidth = Math.max(maxWidth, ctx.measureText(line).width);
  });

  ctx.restore();

  const anchorX = text.x * width;
  let x = anchorX;

  if (text.align === "center") {
    x = anchorX - maxWidth / 2;
  } else if (text.align === "right") {
    x = anchorX - maxWidth;
  }

  return {
    x,
    y: text.y * height,
    width: maxWidth,
    height: lineHeight * lines.length
  };
}

export function cardRect(card, width, height) {
  return {
    x: card.x * width,
    y: card.y * height,
    w: card.w * width,
    h: card.h * height
  };
}

export function blobRect(blob, width, height) {
  return {
    cx: blob.x * width,
    cy: blob.y * height,
    rx: Math.max(8, blob.w * width * 0.5),
    ry: Math.max(8, blob.h * height * 0.5)
  };
}

export function canvasToBlob(canvas, type) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("blob_failed"));
        return;
      }

      resolve(blob);
    }, type);
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1200);
}

export function hexToRgb(hex) {
  const safeHex = String(hex || "#ffffff").replace("#", "");
  return {
    r: parseInt(safeHex.slice(0, 2), 16),
    g: parseInt(safeHex.slice(2, 4), 16),
    b: parseInt(safeHex.slice(4, 6), 16)
  };
}

export function hexToRgba(hex, alpha) {
  const rgb = hexToRgb(hex);
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

function renderBackgroundCache(width, height, source, backgroundCache) {
  if (backgroundCache.width !== width || backgroundCache.height !== height) {
    backgroundCache.width = width;
    backgroundCache.height = height;
  }

  const ctx = backgroundCache.getContext("2d");
  ctx.clearRect(0, 0, width, height);

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, source.canvas.gradientStart);
  gradient.addColorStop(1, source.canvas.gradientEnd);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  source.blobs.forEach((blob) => {
    drawBlob(ctx, blob, width, height);
  });

  const shine = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    0,
    width * 0.5,
    height * 0.45,
    height * 0.56
  );
  shine.addColorStop(
    0,
    source.canvas.theme === "dark" ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.24)"
  );
  shine.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle =
    source.canvas.theme === "dark" ? "rgba(255,255,255,0.022)" : "rgba(255,255,255,0.06)";

  for (let index = 0; index < 160; index += 1) {
    const x = pseudoRandom(index * 23.7) * width;
    const y = pseudoRandom(index * 91.3) * height;
    const size = 0.8 + pseudoRandom(index * 61.2) * 1.3;
    ctx.fillRect(x, y, size, size);
  }
}

function drawBlob(ctx, blob, width, height) {
  const ellipse = blobRect(blob, width, height);

  ctx.save();
  ctx.filter = `blur(${Math.max(0, scaledValue(blob.blur, width, height))}px)`;
  ctx.globalAlpha = blob.opacity;

  const gradient = ctx.createRadialGradient(
    ellipse.cx - ellipse.rx * 0.2,
    ellipse.cy - ellipse.ry * 0.2,
    ellipse.rx * 0.08,
    ellipse.cx,
    ellipse.cy,
    Math.max(ellipse.rx, ellipse.ry)
  );

  gradient.addColorStop(0, hexToRgba(blob.color, 1));
  gradient.addColorStop(1, hexToRgba(blob.color, 0.84));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(ellipse.cx, ellipse.cy, ellipse.rx, ellipse.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGlassCard(ctx, card, width, height, source, caches) {
  const rect = cardRect(card, width, height);
  const radius = Math.min(rect.w, rect.h, scaledValue(card.radius, width, height));
  const blurPx = Math.max(0, scaledValue(card.blur, width, height));
  const pad = Math.max(24, Math.ceil(blurPx * 4));

  if (
    caches.blurScratch.width !== Math.ceil(rect.w + pad * 2) ||
    caches.blurScratch.height !== Math.ceil(rect.h + pad * 2)
  ) {
    caches.blurScratch.width = Math.ceil(rect.w + pad * 2);
    caches.blurScratch.height = Math.ceil(rect.h + pad * 2);
  }

  const tempCtx = caches.blurScratch.getContext("2d");
  tempCtx.clearRect(0, 0, caches.blurScratch.width, caches.blurScratch.height);
  tempCtx.save();
  tempCtx.filter = `blur(${blurPx}px) saturate(115%)`;
  tempCtx.drawImage(
    caches.backgroundCache,
    rect.x - pad,
    rect.y - pad,
    rect.w + pad * 2,
    rect.h + pad * 2,
    0,
    0,
    caches.blurScratch.width,
    caches.blurScratch.height
  );
  tempCtx.restore();

  ctx.save();
  ctx.shadowColor = hexToRgba(
    "#000000",
    card.shadowOpacity * (source.canvas.theme === "dark" ? 0.5 : 0.18)
  );
  ctx.shadowBlur = Math.max(10, radius * 0.75);
  ctx.shadowOffsetY = Math.max(6, radius * 0.22);
  roundedRectPath(ctx, rect.x, rect.y, rect.w, rect.h, radius);
  ctx.fillStyle = "rgba(255,255,255,0.001)";
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundedRectPath(ctx, rect.x, rect.y, rect.w, rect.h, radius);
  ctx.clip();
  ctx.drawImage(caches.blurScratch, rect.x - pad, rect.y - pad);

  ctx.fillStyle = hexToRgba("#ffffff", card.opacity);
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  const sheen = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.w, rect.y + rect.h);
  sheen.addColorStop(0, hexToRgba("#ffffff", source.canvas.theme === "dark" ? 0.2 : 0.34));
  sheen.addColorStop(0.34, "rgba(255,255,255,0.03)");
  sheen.addColorStop(1, hexToRgba("#ffffff", source.canvas.theme === "dark" ? 0.08 : 0.22));
  ctx.fillStyle = sheen;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  const topGlow = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h * 0.42);
  topGlow.addColorStop(0, hexToRgba("#ffffff", source.canvas.theme === "dark" ? 0.18 : 0.46));
  topGlow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = topGlow;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h * 0.42);

  const cornerGlow = ctx.createRadialGradient(
    rect.x + rect.w * 0.18,
    rect.y + rect.h * 0.12,
    0,
    rect.x + rect.w * 0.18,
    rect.y + rect.h * 0.12,
    rect.w * 0.72
  );
  cornerGlow.addColorStop(0, hexToRgba("#ffffff", 0.12));
  cornerGlow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = cornerGlow;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();

  if (card.borderEnabled) {
    ctx.save();
    roundedRectPath(
      ctx,
      rect.x + 0.5,
      rect.y + 0.5,
      rect.w - 1,
      rect.h - 1,
      Math.max(0, radius - 0.5)
    );
    ctx.strokeStyle = hexToRgba("#ffffff", card.borderOpacity);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
}

function drawText(ctx, text, width, height, source) {
  const lines = splitLines(text.content);
  const fontSize = scaledFont(text.size, height);
  const lineHeight = fontSize * 1.22;
  const anchorX = text.x * width;
  const topY = text.y * height;

  ctx.save();
  ctx.font = `600 ${fontSize}px ${FONT_STACK}`;
  ctx.textAlign = text.align;
  ctx.textBaseline = "top";
  ctx.fillStyle = hexToRgba(text.color, text.opacity);
  ctx.shadowColor = hexToRgba("#000000", source.canvas.theme === "dark" ? 0.24 : 0.12);
  ctx.shadowBlur = fontSize * 0.18;
  lines.forEach((line, index) => {
    ctx.fillText(line, anchorX, topY + lineHeight * index);
  });
  ctx.restore();
}

function drawSelection(ctx, width, height, source, measureCanvas) {
  const selected = getSelectedObject(source);

  if (!selected) {
    return;
  }

  ctx.save();
  ctx.strokeStyle = "rgba(255,177,26,0.95)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([8, 6]);

  if (selected.type === "glassCard") {
    const rect = cardRect(selected.item, width, height);
    const radius = Math.min(rect.w, rect.h, scaledValue(selected.item.radius, width, height));
    roundedRectPath(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, radius + 3);
    ctx.stroke();
  } else if (selected.type === "blob") {
    const ellipse = blobRect(selected.item, width, height);
    ctx.beginPath();
    ctx.ellipse(ellipse.cx, ellipse.cy, ellipse.rx + 4, ellipse.ry + 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const bounds = measureTextBounds(measureCanvas.getContext("2d"), selected.item, width, height);
    ctx.strokeRect(bounds.x - 4, bounds.y - 4, bounds.width + 8, bounds.height + 8);
  }

  ctx.restore();
}

function splitLines(value) {
  return String(value || "").split(/\n/);
}

function roundedRectPath(ctx, x, y, width, height, radius) {
  const safeRadius = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + safeRadius, y);
  ctx.arcTo(x + width, y, x + width, y + height, safeRadius);
  ctx.arcTo(x + width, y + height, x, y + height, safeRadius);
  ctx.arcTo(x, y + height, x, y, safeRadius);
  ctx.arcTo(x, y, x + width, y, safeRadius);
  ctx.closePath();
}

function scaledValue(value, width, height) {
  return value * (Math.min(width, height) / 1080);
}

function scaledFont(value, height) {
  return Math.max(8, value * (height / 1080));
}

function pseudoRandom(seed) {
  const value = Math.sin(seed) * 10000;
  return value - Math.floor(value);
}
