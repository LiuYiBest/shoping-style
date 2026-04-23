export const APP_VERSION = "2.2.0";
export const STORAGE_KEY = "frosted-wallpaper-lab-state";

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

const CANVAS_KEYS = ["ratio", "theme", "gradientStart", "gradientEnd", "cornerRadius", "exportSize"];
const BLOB_KEYS = ["id", "x", "y", "w", "h", "color", "opacity", "blur"];
const GLASS_CARD_KEYS = [
  "id",
  "x",
  "y",
  "w",
  "h",
  "radius",
  "blur",
  "opacity",
  "borderEnabled",
  "borderOpacity",
  "shadowOpacity"
];
const TEXT_KEYS = ["id", "x", "y", "size", "color", "opacity", "align", "content"];
const SELECTION_KEYS = ["type", "id"];
const META_KEYS = ["version", "template", "createdAt", "updatedAt"];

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
      ratio: validRatio(rawState?.canvas?.ratio) ? rawState.canvas.ratio : base.canvas.ratio,
      theme:
        rawState?.canvas?.theme === "dark" || rawState?.canvas?.theme === "light"
          ? rawState.canvas.theme
          : base.canvas.theme,
      gradientStart: normalizeColor(rawState?.canvas?.gradientStart, base.canvas.gradientStart),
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

  if (selectionType && getCollection(selectionType, next).some((item) => item.id === selectionId)) {
    next.selection = { type: selectionType, id: selectionId };
  } else {
    next.selection = getFallbackSelection(next);
  }

  return next;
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
    const contentPreview = (item.content || "空文本").replace(/\n/g, " / ").slice(0, 30);
    entries.push({
      type: "text",
      id: item.id,
      label: `文字 ${index + 1}`,
      detail: contentPreview || "空文本"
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
  const { id: _discardedId, ...rest } = selected.item;

  if (selected.type === "glassCard") {
    duplicate = createGlassCard({
      ...rest,
      x: selected.item.x + 0.04,
      y: selected.item.y + 0.04
    });
  } else if (selected.type === "blob") {
    duplicate = createBlob({
      ...rest,
      x: selected.item.x + 0.04,
      y: selected.item.y + 0.04
    });
  } else {
    duplicate = createText({
      ...rest,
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

export function getTemplateLabel(value) {
  return TEMPLATE_OPTIONS.find((item) => item.value === value)?.label || "自定义模板";
}

export function clampNumberValue(value, min, max, fallback) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, numericValue));
}

export function statesEqual(left, right) {
  if (left === right) {
    return true;
  }

  if (!left || !right) {
    return false;
  }

  return (
    compareObjectByKeys(left.canvas, right.canvas, CANVAS_KEYS) &&
    compareCollection(left.blobs, right.blobs, BLOB_KEYS) &&
    compareCollection(left.glassCards, right.glassCards, GLASS_CARD_KEYS) &&
    compareCollection(left.texts, right.texts, TEXT_KEYS) &&
    compareObjectByKeys(left.selection, right.selection, SELECTION_KEYS) &&
    compareObjectByKeys(left.meta, right.meta, META_KEYS)
  );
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

function compareObjectByKeys(left, right, keys) {
  return keys.every((key) => left?.[key] === right?.[key]);
}

function compareCollection(left, right, keys) {
  if (left.length !== right.length) {
    return false;
  }

  return left.every((item, index) => compareObjectByKeys(item, right[index], keys));
}

function hexToRgb(hex) {
  const safeHex = String(hex || "#ffffff").replace("#", "");
  return {
    r: parseInt(safeHex.slice(0, 2), 16),
    g: parseInt(safeHex.slice(2, 4), 16),
    b: parseInt(safeHex.slice(4, 6), 16)
  };
}

export function clamp(value, min, max, fallback) {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, value));
}
