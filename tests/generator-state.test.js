import { describe, expect, it } from "vitest";
import {
  centerSelectedObject,
  createTemplateState,
  deleteSelection,
  duplicateSelectedObject,
  normalizeState,
  reorderSelection
} from "../lib/generator-state";
import { getCanvasSize } from "../lib/generator-renderer";

describe("normalizeState", () => {
  it("fills missing fields and selects a fallback object", () => {
    const normalized = normalizeState({
      meta: { template: "candy-glow" },
      canvas: { ratio: "16:9" },
      glassCards: [],
      texts: [],
      blobs: []
    });

    expect(normalized.canvas.theme).toBe("light");
    expect(normalized.canvas.exportSize).toBe("1920x1080");
    expect(normalized.selection.type).toBe("glassCard");
    expect(normalized.meta.version).toBeDefined();
  });

  it("clamps invalid values and falls back to safe defaults", () => {
    const normalized = normalizeState({
      meta: { template: "soft-daylight", createdAt: "2024-01-01T00:00:00.000Z" },
      canvas: {
        ratio: "bad",
        theme: "unknown",
        gradientStart: "pink",
        gradientEnd: "#123456",
        cornerRadius: 999,
        exportSize: "1x1"
      },
      glassCards: [{ x: -9, y: -9, w: 99, h: 99, radius: 500, blur: 100 }],
      texts: [{ x: 5, y: -2, size: 999, align: "bad", content: 123 }],
      blobs: [{ x: -9, y: 9, w: 9, h: 9, color: "bad", opacity: 9, blur: 999 }]
    });

    expect(normalized.canvas.ratio).toBe("4:3");
    expect(normalized.canvas.theme).toBe("light");
    expect(normalized.canvas.gradientStart).toBe("#f4f2ee");
    expect(normalized.canvas.gradientEnd).toBe("#123456");
    expect(normalized.canvas.cornerRadius).toBe(140);
    expect(normalized.canvas.exportSize).toBe("1600x1200");
    expect(normalized.glassCards[0].radius).toBe(120);
    expect(normalized.texts[0].align).toBe("left");
    expect(normalized.blobs[0].color).toBe("#ffd9b4");
  });
});

describe("selection operations", () => {
  it("duplicates selected object with a new id and offset position", () => {
    const state = createTemplateState("minimal-grayblue");
    const original = state.glassCards[0];

    const changed = duplicateSelectedObject(state);

    expect(changed).toBe(true);
    expect(state.glassCards).toHaveLength(3);
    expect(state.glassCards[1].id).not.toBe(original.id);
    expect(state.glassCards[1].x).toBeCloseTo(original.x + 0.04);
    expect(state.selection.id).toBe(state.glassCards[1].id);
  });

  it("deletes selected object and falls back to another valid selection", () => {
    const state = createTemplateState("night-neon");
    const selectedId = state.selection.id;

    const changed = deleteSelection(state);

    expect(changed).toBe(true);
    expect(state.glassCards.some((item) => item.id === selectedId)).toBe(false);
    expect(["text", "blob", "glassCard", ""]).toContain(state.selection.type);
    expect(state.selection.id).not.toBe(selectedId);
  });

  it("reorders selected object only within valid bounds", () => {
    const state = createTemplateState("minimal-grayblue");
    const firstId = state.glassCards[0].id;
    const secondId = state.glassCards[1].id;

    const moved = reorderSelection(state, 1);

    expect(moved).toBe(true);
    expect(state.glassCards[0].id).toBe(secondId);
    expect(state.glassCards[1].id).toBe(firstId);
    expect(reorderSelection(state, 99)).toBe(false);
  });

  it("centers selected object on the canvas", () => {
    const state = createTemplateState("night-neon");

    const changed = centerSelectedObject(state, "both");

    expect(changed).toBe(true);
    expect(state.glassCards[0].x).toBeCloseTo((1 - state.glassCards[0].w) / 2);
    expect(state.glassCards[0].y).toBeCloseTo((1 - state.glassCards[0].h) / 2);
  });
});

describe("getCanvasSize", () => {
  it("keeps canvas inside the available frame for wide ratios", () => {
    const size = getCanvasSize(1000, 600, "16:9");

    expect(size.width).toBeLessThanOrEqual(956);
    expect(size.height).toBeLessThanOrEqual(556);
    expect(size.width / size.height).toBeCloseTo(16 / 9, 1);
  });

  it("keeps canvas inside the available frame for tall ratios", () => {
    const size = getCanvasSize(500, 900, "9:16");

    expect(size.width).toBeLessThanOrEqual(456);
    expect(size.height).toBeLessThanOrEqual(856);
    expect(size.width / size.height).toBeCloseTo(9 / 16, 1);
  });
});
