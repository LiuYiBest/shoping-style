export const APP_VERSION = "2.1.0";
export const STORAGE_KEY = "frosted-wallpaper-lab-state";
export const FONT_STACK =
  '"Segoe UI Variable", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

export const RATIO_MAP = {
  "16:9": { width: 16, height: 9 },
  "4:3": { width: 4, height: 3 },
  "9:16": { width: 9, height: 16 },
  "1:1": { width: 1, height: 1 }
};

export const EXPORT_SIZE_MAP = {
  "16:9": ["1920x1080", "2560x1440", "3840x2160"],
  "4:3": ["1600x1200", "2048x1536", "3200x2400"],
  "9:16": ["1080x1920", "1440x2560", "2160x3840"],
  "1:1": ["2048x2048", "3000x3000", "4096x4096"]
};

export const TEMPLATE_OPTIONS = [
  { value: "candy-glow", label: "糖果渐变" },
  { value: "night-neon", label: "夜色霓雾" },
  { value: "soft-daylight", label: "柔光白昼" },
  { value: "minimal-grayblue", label: "灰蓝极简" }
];

export const OBJECT_LABELS = {
  blob: "光斑",
  glassCard: "玻璃卡片",
  text: "文字"
};

let uniqueId = 0;

export function createInitialState(templateName = "candy-glow") {
  return createTemplateState(templateName);
}

export function createTemplateState(templateName) {
  const templates = {
    "candy-glow": () => ({
      canvas: {
        ratio: "16:9",
        theme: "light",
        gradientStart: "#bfd9ea",
        gradientEnd: "#e3eff5",
        cornerRadius: 26,
        exportSize: "1920x1080"
      },
      blobs: [
        createBlob({
          x: 0.12,
          y: 0.18,
          w: 0.38,
          h: 0.56,
          color: "#ff9f7b",
          opacity: 0.84,
          blur: 58
        }),
        createBlob({
          x: 0.84,
          y: 0.84,
          w: 0.22,
          h: 0.34,
          color: "#a88cf1",
          opacity: 0.72,
          blur: 52
        }),
        createBlob({
          x: 0.78,
          y: 0.86,
          w: 0.16,
          h: 0.22,
          color: "#67c7ef",
          opacity: 0.48,
          blur: 44
        })
      ],
      glassCards: [
        createGlassCard({
          x: 0.36,
          y: 0.3,
          w: 0.46,
          h: 0.36,
          radius: 22,
          blur: 20,
          opacity: 0.22,
          borderEnabled: true,
          borderOpacity: 0.16,
          shadowOpacity: 0.18
        })
      ],
      texts: [],
      selection: { type: "glassCard", id: "" },
      meta: buildMeta("candy-glow")
    }),
    "night-neon": () => ({
      canvas: {
        ratio: "16:9",
        theme: "dark",
        gradientStart: "#0c0d12",
        gradientEnd: "#171b25",
        cornerRadius: 28,
        exportSize: "1920x1080"
      },
      blobs: [
        createBlob({
          x: 0.56,
          y: 0.44,
          w: 0.34,
          h: 0.52,
          color: "#ff9a5f",
          opacity: 0.92,
          blur: 72
        }),
        createBlob({
          x: 0.86,
          y: 0.8,
          w: 0.18,
          h: 0.3,
          color: "#b88ae9",
          opacity: 0.74,
          blur: 54
        }),
        createBlob({
          x: 0.9,
          y: 0.84,
          w: 0.16,
          h: 0.28,
          color: "#57d3f4",
          opacity: 0.48,
          blur: 46
        })
      ],
      glassCards: [
        createGlassCard({
          x: 0.57,
          y: 0.45,
          w: 0.33,
          h: 0.28,
          radius: 20,
          blur: 24,
          opacity: 0.16,
          borderEnabled: true,
          borderOpacity: 0.18,
          shadowOpacity: 0.26
        })
      ],
      texts: [
        createText({
          x: 0.22,
          y: 0.2,
          size: 56,
          color: "#f1f5fb",
          opacity: 0.86,
          align: "left",
          content: "Neon\nAfterglow"
        })
      ],
      selection: { type: "glassCard", id: "" },
      meta: buildMeta("night-neon")
    }),
    "soft-daylight": () => ({
      canvas: {
        ratio: "4:3",
        theme: "light",
        gradientStart: "#f4f2ee",
        gradientEnd: "#eceff3",
        cornerRadius: 30,
        exportSize: "1600x1200"
      },
      blobs: [
        createBlob({
          x: 0.18,
          y: 0.18,
          w: 0.28,
          h: 0.34,
          color: "#ffd9b4",
          opacity: 0.62,
          blur: 60
        }),
        createBlob({
          x: 0.76,
          y: 0.24,
          w: 0.26,
          h: 0.24,
          color: "#d3dbff",
          opacity: 0.56,
          blur: 70
        }),
        createBlob({
          x: 0.72,
          y: 0.78,
          w: 0.24,
          h: 0.22,
          color: "#bfd0f4",
          opacity: 0.46,
          blur: 62
        })
      ],
      glassCards: [
        createGlassCard({
          x: 0.22,
          y: 0.24,
          w: 0.56,
          h: 0.46,
          radius: 34,
          blur: 22,
          opacity: 0.24,
          borderEnabled: true,
          borderOpacity: 0.2,
          shadowOpacity: 0.14
        })
      ],
      texts: [
        createText({
          x: 0.28,
          y: 0.34,
          size: 52,
          color: "#ffffff",
          opacity: 0.88,
          align: "left",
          content: "Soft Morning"
        }),
        createText({
          x: 0.28,
          y: 0.46,
          size: 22,
          color: "#758092",
          opacity: 0.88,
          align: "left",
          content: "clean frosted glass / soft daylight"
        })
      ],
      selection: { type: "glassCard", id: "" },
      meta: buildMeta("soft-daylight")
    }),
    "minimal-grayblue": () => ({
      canvas: {
        ratio: "1:1",
        theme: "light",
        gradientStart: "#cad6de",
        gradientEnd: "#e6edf2",
        cornerRadius: 40,
        exportSize: "2048x2048"
      },
      blobs: [
        createBlob({
          x: 0.26,
          y: 0.22,
          w: 0.34,
          h: 0.34,
          color: "#f4f6f9",
          opacity: 0.74,
          blur: 86
        }),
        createBlob({
          x: 0.78,
          y: 0.78,
          w: 0.26,
          h: 0.26,
          color: "#b9c8d9",
          opacity: 0.6,
          blur: 78
        })
      ],
      glassCards: [
        createGlassCard({
          x: 0.15,
          y: 0.17,
          w: 0.7,
          h: 0.58,
          radius: 32,
          blur: 26,
          opacity: 0.22,
          borderEnabled: true,
          borderOpacity: 0.15,
          shadowOpacity: 0.16
        }),
        createGlassCard({
          x: 0.56,
          y: 0.08,
          w: 0.16,
          h: 0.1,
          radius: 999,
          blur: 14,
          opacity: 0.18,
          borderEnabled: true,
          borderOpacity: 0.12,
          shadowOpacity: 0.1
        })
      ],
      texts: [
        createText({
          x: 0.18,
          y: 0.3,
          size: 64,
          color: "#ffffff",
          opacity: 0.82,
          align: "left",
          content: "Minimal\nGlass"
        }),
        createText({
          x: 0.18,
          y: 0.66,
          size: 20,
          color: "#556170",
          opacity: 0.74,
          align: "left",
          content: "clean layout for poster and square wallpaper"
        })
      ],
      selection: { type: "glassCard", id: "" },
      meta: buildMeta("minimal-grayblue")
    })
  };

  const builder = templates[templateName] || templates["candy-glow"];
  const nextState = builder();

  if (!nextState.selection.id && nextState.glassCards[0]) {
    nextState.selection.id = nextState.glassCards[0].id;
  }

  return nextState;
}

function buildMeta(template) {
  const now = new Date().toISOString();
  return {
    version: APP_VERSION,
    template,
    createdAt: now,
    updatedAt: now
  };
}

export function createBlob(overrides = {}) {
  return {
    id: createId("blob"),
    x: 0.5,
    y: 0.5,
    w: 0.24,
    h: 0.24,
    color: "#ffffff",
    opacity: 0.5,
    blur: 48,
    ...overrides
  };
}

export function createGlassCard(overrides = {}) {
  return {
    id: createId("card"),
    x: 0.25,
    y: 0.3,
    w: 0.35,
    h: 0.25,
    radius: 24,
    blur: 22,
    opacity: 0.22,
    borderEnabled: true,
    borderOpacity: 0.16,
    shadowOpacity: 0.2,
    ...overrides
  };
}

export function createText(overrides = {}) {
  return {
    id: createId("text"),
    x: 0.5,
    y: 0.5,
    size: 34,
    color: "#ffffff",
    opacity: 0.8,
    align: "center",
    content: "New Text",
    ...overrides
  };
}

export function createId(prefix) {
  uniqueId += 1;
  return `${prefix}-${Date.now().toString(36)}-${uniqueId.toString(36)}`;
}

export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function validRatio(value) {
  return Object.prototype.hasOwnProperty.call(RATIO_MAP, value);
}

export function normalizeState(rawState) {
  const templateName = rawState?.meta?.template || "candy-glow";
  const base = createTemplateState(templateName);
  const exportSizes =
    EXPORT_SIZE_MAP[
      validRatio(rawState?.canvas?.ratio) ? rawState.canvas.ratio : base.canvas.ratio
    ];

  const next = {
    canvas: {
      ratio: validRatio(rawState?.canvas?.ratio)
        ? rawState.canvas.ratio
        : base.canvas.ratio,
      theme:
        rawState?.canvas?.theme === "dark" || rawState?.canvas?.theme === "light"
          ? rawState.canvas.theme
          : base.canvas.theme,
      gradientStart: normalizeColor(
        rawState?.canvas?.gradientStart,
        base.canvas.gradientStart
      ),
      gradientEnd: normalizeColor(rawState?.canvas?.gradientEnd, base.canvas.gradientEnd),
      cornerRadius: clampNumber(rawState?.canvas?.cornerRadius, 0, 140, base.canvas.cornerRadius),
      exportSize: exportSizes.includes(rawState?.canvas?.exportSize)
        ? rawState.canvas.exportSize
        : exportSizes[0]
    },
    blobs: normalizeCollection(rawState?.blobs, base.blobs, normalizeBlob),
    glassCards: normalizeCollection(rawState?.glassCards, base.glassCards, normalizeGlassCard),
    texts: normalizeCollection(rawState?.texts, base.texts, normalizeText),
    selection: { type: "", id: "" },
    meta: {
      version: APP_VERSION,
      template: templateName,
      createdAt: rawState?.meta?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  };

  const selectionType = rawState?.selection?.type;
  const selectionId = rawState?.selection?.id;

  if (
    selectionType &&
    getCollection(selectionType, next).some((item) => item.id === selectionId)
  ) {
    next.selection = { type: selectionType, id: selectionId };
  } else {
    next.selection = getFallbackSelection(next);
  }

  return next;
}

function normalizeCollection(list, fallbackList, normalizer) {
  if (!Array.isArray(list) || list.length === 0) {
    return clone(fallbackList);
  }

  return list.map((item, index) => normalizer(item, fallbackList[index % fallbackList.length]));
}

function normalizeBlob(item, fallback) {
  return {
    id: item?.id ? String(item.id) : createId("blob"),
    x: clamp(normalizeNumber(item?.x, fallback.x), -0.5, 1.5, fallback.x),
    y: clamp(normalizeNumber(item?.y, fallback.y), -0.5, 1.5, fallback.y),
    w: clamp(normalizeNumber(item?.w, fallback.w), 0.04, 1.5, fallback.w),
    h: clamp(normalizeNumber(item?.h, fallback.h), 0.04, 1.5, fallback.h),
    color: normalizeColor(item?.color, fallback.color),
    opacity: clamp(normalizeNumber(item?.opacity, fallback.opacity), 0, 1, fallback.opacity),
    blur: clamp(normalizeNumber(item?.blur, fallback.blur), 0, 180, fallback.blur)
  };
}

function normalizeGlassCard(item, fallback) {
  return {
    id: item?.id ? String(item.id) : createId("card"),
    x: clamp(normalizeNumber(item?.x, fallback.x), -0.3, 1.1, fallback.x),
    y: clamp(normalizeNumber(item?.y, fallback.y), -0.3, 1.1, fallback.y),
    w: clamp(normalizeNumber(item?.w, fallback.w), 0.05, 1.2, fallback.w),
    h: clamp(normalizeNumber(item?.h, fallback.h), 0.05, 1.2, fallback.h),
    radius: clamp(normalizeNumber(item?.radius, fallback.radius), 0, 120, fallback.radius),
    blur: clamp(normalizeNumber(item?.blur, fallback.blur), 0, 60, fallback.blur),
    opacity: clamp(normalizeNumber(item?.opacity, fallback.opacity), 0, 1, fallback.opacity),
    borderEnabled:
      typeof item?.borderEnabled === "boolean" ? item.borderEnabled : fallback.borderEnabled,
    borderOpacity: clamp(
      normalizeNumber(item?.borderOpacity, fallback.borderOpacity),
      0,
      1,
      fallback.borderOpacity
    ),
    shadowOpacity: clamp(
      normalizeNumber(item?.shadowOpacity, fallback.shadowOpacity),
      0,
      1,
      fallback.shadowOpacity
    )
  };
}

function normalizeText(item, fallback) {
  return {
    id: item?.id ? String(item.id) : createId("text"),
    x: clamp(normalizeNumber(item?.x, fallback.x), 0, 1, fallback.x),
    y: clamp(normalizeNumber(item?.y, fallback.y), 0, 1, fallback.y),
    size: clamp(normalizeNumber(item?.size, fallback.size), 8, 160, fallback.size),
    color: normalizeColor(item?.color, fallback.color),
    opacity: clamp(normalizeNumber(item?.opacity, fallback.opacity), 0, 1, fallback.opacity),
    align:
      item?.align === "left" || item?.align === "center" || item?.align === "right"
        ? item.align
        : fallback.align,
    content: typeof item?.content === "string" ? item.content : fallback.content
  };
}

function normalizeNumber(value, fallback) {
  return Number.isFinite(Number(value)) ? Number(value) : fallback;
}

function normalizeColor(value, fallback) {
  return /^#[0-9a-f]{6}$/i.test(String(value || "")) ? String(value) : fallback;
}

function clampNumber(value, min, max, fallback) {
  return clamp(normalizeNumber(value, fallback), min, max, fallback);
}

export function clamp(value, min, max, fallback) {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, value));
}

export function getCollection(type, source) {
  if (type === "blob") {
    return source.blobs;
  }

  if (type === "glassCard") {
    return source.glassCards;
  }

  if (type === "text") {
    return source.texts;
  }

  return [];
}

export function getSelectedObject(source) {
  const type = source.selection?.type;
  const id = source.selection?.id;

  if (!type || !id) {
    return null;
  }

  const collection = getCollection(type, source);
  const index = collection.findIndex((item) => item.id === id);

  if (index === -1) {
    return null;
  }

  return {
    type,
    id,
    index,
    item: collection[index],
    collection
  };
}

export function getFallbackSelection(source) {
  if (source.glassCards[0]) {
    return { type: "glassCard", id: source.glassCards[0].id };
  }

  if (source.texts[0]) {
    return { type: "text", id: source.texts[0].id };
  }

  if (source.blobs[0]) {
    return { type: "blob", id: source.blobs[0].id };
  }

  return { type: "", id: "" };
}

export function createLayerEntries(source) {
  const entries = [];

  source.blobs.forEach((item, index) => {
    entries.push({
      type: "blob",
      id: item.id,
      label: `光斑 ${index + 1}`,
      detail: `${Math.round(item.w * 100)}% × ${Math.round(item.h * 100)}%`
    });
  });

  source.glassCards.forEach((item, index) => {
    entries.push({
      type: "glassCard",
      id: item.id,
      label: `玻璃卡片 ${index + 1}`,
      detail: `${Math.round(item.w * 100)}% × ${Math.round(item.h * 100)}%`
    });
  });

  source.texts.forEach((item, index) => {
    entries.push({
      type: "text",
      id: item.id,
      label: `文字 ${index + 1}`,
      detail: (item.content || "空文本").replace(/\n/g, " / ").slice(0, 30) || "空文本"
    });
  });

  return entries;
}

export function markUpdated(source) {
  source.meta.version = APP_VERSION;
  source.meta.updatedAt = new Date().toISOString();
}

export function formatPercent(value) {
  return (value * 100).toFixed(1);
}

export function reorderSelection(source, direction) {
  const selected = getSelectedObject(source);

  if (!selected) {
    return false;
  }

  const nextIndex = selected.index + direction;

  if (nextIndex < 0 || nextIndex >= selected.collection.length) {
    return false;
  }

  const moved = selected.collection.splice(selected.index, 1)[0];
  selected.collection.splice(nextIndex, 0, moved);
  return true;
}

export function deleteSelection(source) {
  const selected = getSelectedObject(source);

  if (!selected) {
    return false;
  }

  selected.collection.splice(selected.index, 1);
  source.selection = getFallbackSelection(source);
  return true;
}

export function duplicateSelectedObject(source) {
  const selected = getSelectedObject(source);

  if (!selected) {
    return false;
  }

  let duplicate;

  if (selected.type === "glassCard") {
    duplicate = createGlassCard({
      ...selected.item,
      x: selected.item.x + 0.04,
      y: selected.item.y + 0.04
    });
  } else if (selected.type === "blob") {
    duplicate = createBlob({
      ...selected.item,
      x: selected.item.x + 0.04,
      y: selected.item.y + 0.04
    });
  } else {
    duplicate = createText({
      ...selected.item,
      x: selected.item.x + 0.03,
      y: selected.item.y + 0.03
    });
  }

  constrainObject(selected.type, duplicate);
  selected.collection.splice(selected.index + 1, 0, duplicate);
  source.selection = { type: selected.type, id: duplicate.id };
  return true;
}

export function nudgeSelectedObject(source, deltaX, deltaY) {
  const selected = getSelectedObject(source);

  if (!selected) {
    return false;
  }

  selected.item.x += deltaX;
  selected.item.y += deltaY;
  constrainObject(selected.type, selected.item);
  return true;
}

export function centerSelectedObject(source, axis = "both") {
  const selected = getSelectedObject(source);

  if (!selected) {
    return false;
  }

  if (selected.type === "glassCard") {
    if (axis === "x" || axis === "both") {
      selected.item.x = (1 - selected.item.w) / 2;
    }
    if (axis === "y" || axis === "both") {
      selected.item.y = (1 - selected.item.h) / 2;
    }
  } else {
    if (axis === "x" || axis === "both") {
      selected.item.x = 0.5;
    }
    if (axis === "y" || axis === "both") {
      selected.item.y = 0.5;
    }
  }

  constrainObject(selected.type, selected.item);
  return true;
}

export function constrainObject(type, item) {
  if (type === "glassCard") {
    item.w = clamp(item.w, 0.05, 1.2, item.w);
    item.h = clamp(item.h, 0.05, 1.2, item.h);
    item.x = clamp(item.x, -0.2, 1 - item.w + 0.2, item.x);
    item.y = clamp(item.y, -0.2, 1 - item.h + 0.2, item.y);
    return;
  }

  if (type === "blob") {
    item.w = clamp(item.w, 0.04, 1.5, item.w);
    item.h = clamp(item.h, 0.04, 1.5, item.h);
    item.x = clamp(item.x, -0.5, 1.5, item.x);
    item.y = clamp(item.y, -0.5, 1.5, item.y);
    return;
  }

  item.x = clamp(item.x, 0, 1, item.x);
  item.y = clamp(item.y, 0, 1, item.y);
}

export function applyThemePalette(source, theme) {
  source.canvas.theme = theme;

  if (theme === "dark") {
    source.canvas.gradientStart = "#0c0d12";
    source.canvas.gradientEnd = "#161920";
    source.texts.forEach((item, index) => {
      if (index === 0) {
        item.color = "#d4d6dd";
      }
    });
    return;
  }

  source.canvas.gradientStart = "#bfd9ea";
  source.canvas.gradientEnd = "#e3eff5";
  source.texts.forEach((item, index) => {
    if (index === 0) {
      item.color = "#ffffff";
    }
  });
}

export function randomizePalette(source) {
  const palettes = [
    { start: "#bfd2e6", end: "#dcecf4", colors: ["#ff8f84", "#a28dec", "#66c7ee"] },
    { start: "#111118", end: "#171d28", colors: ["#ff9b62", "#b68ae9", "#4fd7f4"] },
    { start: "#d7d1c8", end: "#e9ecef", colors: ["#ffd4a4", "#d7c7f7", "#b8d7ef"] },
    { start: "#a9bccd", end: "#dbe7ed", colors: ["#f78ea3", "#8ea3f7", "#b6e8ff"] }
  ];

  const selected = palettes[Math.floor(Math.random() * palettes.length)];
  source.canvas.gradientStart = selected.start;
  source.canvas.gradientEnd = selected.end;
  source.canvas.theme = luminance(selected.start) < 0.36 ? "dark" : "light";

  source.blobs.forEach((item, index) => {
    item.color = selected.colors[index % selected.colors.length];
  });
}

export function randomPaletteColor() {
  const pool = ["#ff8f84", "#ffc778", "#8fa3ff", "#5bd0f5", "#c190ec", "#9de2c9"];
  return pool[Math.floor(Math.random() * pool.length)];
}

export function luminance(hex) {
  const rgb = hexToRgb(hex);
  return (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
}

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
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function scaledValue(value, width, height) {
  return value * (Math.min(width, height) / 1080);
}

function scaledFont(value, height) {
  return Math.max(8, value * (height / 1080));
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

function pseudoRandom(seed) {
  const value = Math.sin(seed) * 10000;
  return value - Math.floor(value);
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
