"use client";

import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  APP_VERSION,
  EXPORT_SIZE_MAP,
  OBJECT_LABELS,
  STORAGE_KEY,
  TEMPLATE_OPTIONS,
  applyThemePalette,
  centerSelectedObject,
  clampNumberValue,
  clone,
  constrainObject,
  createBlob,
  createGlassCard,
  createInitialState,
  createLayerEntries,
  createTemplateState,
  createText,
  deleteSelection,
  duplicateSelectedObject,
  formatPercent,
  getSelectedObject,
  getTemplateLabel,
  markUpdated,
  normalizeState,
  nudgeSelectedObject,
  randomPaletteColor,
  randomizePalette,
  reorderSelection,
  statesEqual
} from "../lib/generator-state";
import { canvasToBlob, downloadBlob, renderScene } from "../lib/generator-renderer";

const HISTORY_LIMIT = 80;

export function useEditorState() {
  const [state, setState] = useState(() => createInitialState());
  const [status, setStatus] = useState("就绪");
  const [hydrated, setHydrated] = useState(false);
  const [historyState, setHistoryState] = useState({ past: 0, future: 0 });

  const stateRef = useRef(state);
  const historyRef = useRef({ past: [], future: [] });
  const persistTimerRef = useRef(null);
  const previewFrameRef = useRef(null);
  const pendingPreviewStateRef = useRef(null);

  const selected = useMemo(() => getSelectedObject(state), [state]);
  const layerEntries = useMemo(() => createLayerEntries(state), [state]);
  const exportOptions = EXPORT_SIZE_MAP[state.canvas.ratio];
  const selectionLabel = selected ? OBJECT_LABELS[selected.type] : "未选择";
  const canUndo = historyState.past > 0;
  const canRedo = historyState.future > 0;

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);

      if (raw) {
        const restored = normalizeState(JSON.parse(raw));
        stateRef.current = restored;
        setState(restored);
        setStatus("已恢复上次编辑状态");
      }
    } catch {
      setStatus("未能恢复本地存档，已加载默认模板");
    }

    resetHistory();
    setHydrated(true);

    return () => {
      window.clearTimeout(persistTimerRef.current);
      if (previewFrameRef.current) {
        window.cancelAnimationFrame(previewFrameRef.current);
      }
    };
  }, [resetHistory]);

  useEffect(() => {
    if (!hydrated) {
      return undefined;
    }

    window.clearTimeout(persistTimerRef.current);
    persistTimerRef.current = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateRef.current));
      } catch {
        setStatus("本地自动保存失败");
      }
    }, 180);

    return () => {
      window.clearTimeout(persistTimerRef.current);
    };
  }, [hydrated, state]);

  const syncHistoryState = useCallback(() => {
    setHistoryState({
      past: historyRef.current.past.length,
      future: historyRef.current.future.length
    });
  }, []);

  const resetHistory = useCallback(() => {
    historyRef.current = { past: [], future: [] };
    syncHistoryState();
  }, [syncHistoryState]);

  function pushHistorySnapshot(snapshot) {
    historyRef.current.past.push(clone(snapshot));

    if (historyRef.current.past.length > HISTORY_LIMIT) {
      historyRef.current.past.shift();
    }

    historyRef.current.future = [];
    syncHistoryState();
  }

  function flushPreview(nextState, transition) {
    stateRef.current = nextState;
    pendingPreviewStateRef.current = nextState;

    if (previewFrameRef.current) {
      return;
    }

    previewFrameRef.current = window.requestAnimationFrame(() => {
      previewFrameRef.current = null;
      const pendingState = pendingPreviewStateRef.current;

      if (!pendingState) {
        return;
      }

      if (transition) {
        startTransition(() => {
          setState(pendingState);
        });
      } else {
        setState(pendingState);
      }
    });
  }

  function finalizeStateChange(before, nextState, nextStatus, options = {}) {
    const { pushHistory = true, transition = false, markAsUpdated = true } = options;

    if (markAsUpdated) {
      markUpdated(nextState);
    }

    if (pushHistory) {
      pushHistorySnapshot(before);
    }

    flushPreview(nextState, transition);

    if (nextStatus) {
      setStatus(nextStatus);
    }

    return true;
  }

  function commit(mutator, nextStatus, options = {}) {
    const before = clone(stateRef.current);
    const nextState = clone(before);
    const result = mutator(nextState, before);

    if (result === false || statesEqual(before, nextState)) {
      return false;
    }

    return finalizeStateChange(before, nextState, nextStatus, options);
  }

  function replaceState(nextState, nextStatus, options = {}) {
    const before = clone(stateRef.current);
    const preparedState = clone(nextState);

    if (statesEqual(before, preparedState)) {
      return false;
    }

    return finalizeStateChange(before, preparedState, nextStatus, options);
  }

  function applyTransientState(nextState, options = {}) {
    const { status: nextStatus, markAsUpdated = true, transition = true } = options;

    if (markAsUpdated) {
      markUpdated(nextState);
    }

    flushPreview(nextState, transition);

    if (nextStatus) {
      setStatus(nextStatus);
    }
  }

  function updateSelectedObject(mutator, nextStatus) {
    return commit((nextState) => {
      const active = getSelectedObject(nextState);

      if (!active) {
        return false;
      }

      mutator(active.item, active, nextState);
      constrainObject(active.type, active.item);
      return true;
    }, nextStatus);
  }

  async function exportPng(renderer) {
    try {
      if (!renderer) {
        setStatus("渲染器尚未就绪");
        return;
      }

      const [width, height] = stateRef.current.canvas.exportSize.split("x").map(Number);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");

      renderScene(context, width, height, false, stateRef.current, renderer);

      const blob = await canvasToBlob(canvas, "image/png");
      downloadBlob(blob, `frosted-wallpaper-${stateRef.current.canvas.ratio.replace(":", "x")}.png`);
      setStatus("PNG 已导出");
    } catch {
      setStatus("PNG 导出失败");
    }
  }

  function exportConfig() {
    try {
      const blob = new Blob([JSON.stringify(stateRef.current, null, 2)], {
        type: "application/json"
      });
      downloadBlob(blob, "frosted-wallpaper-config.json");
      setStatus("配置 JSON 已导出");
    } catch {
      setStatus("配置导出失败");
    }
  }

  async function importConfig(file) {
    const content = await file.text();

    try {
      const parsed = JSON.parse(content);
      replaceState(normalizeState(parsed), "配置已导入");
    } catch {
      setStatus("配置文件无效");
    }
  }

  function undo() {
    const previous = historyRef.current.past.pop();

    if (!previous) {
      return;
    }

    historyRef.current.future.push(clone(stateRef.current));
    markUpdated(previous);
    flushPreview(clone(previous), false);
    syncHistoryState();
    setStatus("已撤销");
  }

  function redo() {
    const nextState = historyRef.current.future.pop();

    if (!nextState) {
      return;
    }

    historyRef.current.past.push(clone(stateRef.current));
    markUpdated(nextState);
    flushPreview(clone(nextState), false);
    syncHistoryState();
    setStatus("已重做");
  }

  const actions = {
    commit,
    replaceState,
    undo,
    redo,
    importConfig,
    exportConfig,
    exportPng,
    applyTransientState,
    pushHistorySnapshot,
    setStatus,
    clearSelection() {
      commit((nextState) => {
        if (!nextState.selection.type) {
          return false;
        }

        nextState.selection = { type: "", id: "" };
        return true;
      }, "已取消选中");
    },
    selectObject(type, id) {
      const nextState = clone(stateRef.current);
      nextState.selection = { type, id };
      applyTransientState(nextState, { markAsUpdated: false, transition: false });
    },
    addGlassCard() {
      commit((nextState) => {
        const card = createGlassCard({
          x: 0.22 + nextState.glassCards.length * 0.03,
          y: 0.22 + nextState.glassCards.length * 0.03
        });
        nextState.glassCards.push(card);
        nextState.selection = { type: "glassCard", id: card.id };
        return true;
      }, "已新增玻璃卡片");
    },
    addBlob() {
      commit((nextState) => {
        const blob = createBlob({
          x: 0.48 + (nextState.blobs.length % 3) * 0.08,
          y: 0.48 + (nextState.blobs.length % 2) * 0.06,
          color: randomPaletteColor()
        });
        nextState.blobs.push(blob);
        nextState.selection = { type: "blob", id: blob.id };
        return true;
      }, "已新增背景光斑");
    },
    addText() {
      commit((nextState) => {
        const text = createText({
          x: 0.5,
          y: 0.5 + nextState.texts.length * 0.05,
          content: `Text ${nextState.texts.length + 1}`
        });
        nextState.texts.push(text);
        nextState.selection = { type: "text", id: text.id };
        return true;
      }, "已新增文字对象");
    },
    setTemplate(value) {
      replaceState(createTemplateState(value), `模板已切换为「${getTemplateLabel(value)}」`);
    },
    setTheme(value) {
      commit((nextState) => {
        applyThemePalette(nextState, value);
        return true;
      }, `主题已切换为${value === "dark" ? "夜幕" : "白昼"}`);
    },
    setRatio(value) {
      commit((nextState) => {
        nextState.canvas.ratio = value;
        nextState.canvas.exportSize = EXPORT_SIZE_MAP[value][0];
        return true;
      }, `画布比例已切换为 ${value}`);
    },
    setGradientStart(value) {
      commit((nextState) => {
        nextState.canvas.gradientStart = value;
        return true;
      });
    },
    setGradientEnd(value) {
      commit((nextState) => {
        nextState.canvas.gradientEnd = value;
        return true;
      });
    },
    setCornerRadius(value) {
      commit((nextState) => {
        nextState.canvas.cornerRadius = clampNumberValue(value, 0, 140, 26);
        return true;
      });
    },
    setExportSize(value) {
      commit((nextState) => {
        nextState.canvas.exportSize = value;
        return true;
      });
    },
    randomizePalette() {
      commit((nextState) => {
        randomizePalette(nextState);
        return true;
      }, "已生成一组新的背景配色");
    },
    resetTemplate() {
      replaceState(createTemplateState(stateRef.current.meta.template || "candy-glow"), "当前模板已重置");
    },
    reorderSelection(direction) {
      commit((nextState) => reorderSelection(nextState, direction), "图层顺序已调整");
    },
    deleteSelected() {
      commit((nextState) => deleteSelection(nextState), "对象已删除");
    },
    duplicateSelected() {
      commit((nextState) => duplicateSelectedObject(nextState), "已复制选中对象");
    },
    nudgeSelected(deltaX, deltaY) {
      const label = deltaX !== 0 ? "横向微调" : "纵向微调";
      commit((nextState) => nudgeSelectedObject(nextState, deltaX, deltaY), `${label}已应用`);
    },
    centerSelected(axis) {
      const label =
        axis === "x" ? "已水平居中" : axis === "y" ? "已垂直居中" : "已居中到画布";
      commit((nextState) => centerSelectedObject(nextState, axis), label);
    },
    fillSelectedCard() {
      updateSelectedObject((item) => {
        item.x = 0;
        item.y = 0;
        item.w = 1;
        item.h = 1;
      }, "卡片已铺满当前画布");
    },
    updateSelectedObject
  };

  return {
    APP_VERSION,
    TEMPLATE_OPTIONS,
    canRedo,
    canUndo,
    exportOptions,
    formatPercent,
    historyState,
    layerEntries,
    selected,
    selectionLabel,
    state,
    stateRef,
    status,
    actions
  };
}
