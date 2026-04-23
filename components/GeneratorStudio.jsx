"use client";

import { useEffect, useRef, useState } from "react";
import {
  APP_VERSION,
  EXPORT_SIZE_MAP,
  OBJECT_LABELS,
  STORAGE_KEY,
  TEMPLATE_OPTIONS,
  applyThemePalette,
  canvasToBlob,
  centerSelectedObject,
  clone,
  constrainObject,
  createBlob,
  createGlassCard,
  createInitialState,
  createLayerEntries,
  createRendererCaches,
  createTemplateState,
  createText,
  deleteSelection,
  downloadBlob,
  duplicateSelectedObject,
  formatPercent,
  getCanvasSize,
  getSelectedObject,
  hitTest,
  markUpdated,
  normalizeState,
  nudgeSelectedObject,
  randomPaletteColor,
  randomizePalette,
  renderScene,
  reorderSelection
} from "../lib/generator-core";

const HISTORY_LIMIT = 80;

const THEME_OPTIONS = [
  { value: "light", label: "白昼" },
  { value: "dark", label: "夜幕" }
];

const RATIO_OPTIONS = ["16:9", "4:3", "9:16", "1:1"];

const TEXT_ALIGN_OPTIONS = [
  { value: "left", label: "左对齐" },
  { value: "center", label: "居中" },
  { value: "right", label: "右对齐" }
];

export default function GeneratorStudio() {
  const [state, setState] = useState(() => createInitialState());
  const [status, setStatus] = useState("就绪");
  const [canvasMetrics, setCanvasMetrics] = useState({ width: 0, height: 0, dpr: 1 });
  const [hydrated, setHydrated] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [historyState, setHistoryState] = useState({ past: 0, future: 0 });

  const frameRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const rendererRef = useRef(null);
  const dragRef = useRef(null);
  const persistTimerRef = useRef(null);
  const stateRef = useRef(state);
  const canvasMetricsRef = useRef(canvasMetrics);
  const historyRef = useRef({ past: [], future: [] });

  const selected = getSelectedObject(state);
  const layerEntries = createLayerEntries(state);
  const exportOptions = EXPORT_SIZE_MAP[state.canvas.ratio];
  const canUndo = historyState.past > 0;
  const canRedo = historyState.future > 0;

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    canvasMetricsRef.current = canvasMetrics;
  }, [canvasMetrics]);

  useEffect(() => {
    rendererRef.current = createRendererCaches();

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
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return undefined;
    }

    window.clearTimeout(persistTimerRef.current);
    persistTimerRef.current = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        setStatus("本地自动保存失败");
      }
    }, 180);

    return () => {
      window.clearTimeout(persistTimerRef.current);
    };
  }, [hydrated, state]);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;

    if (!frame || !canvas) {
      return undefined;
    }

    function resizeCanvas() {
      const rect = frame.getBoundingClientRect();

      if (!rect.width || !rect.height) {
        return;
      }

      const size = getCanvasSize(rect.width, rect.height, stateRef.current.canvas.ratio);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.style.width = `${size.width}px`;
      canvas.style.height = `${size.height}px`;
      canvas.width = Math.floor(size.width * dpr);
      canvas.height = Math.floor(size.height * dpr);

      setCanvasMetrics({ width: size.width, height: size.height, dpr });
    }

    resizeCanvas();

    let observer;

    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(resizeCanvas);
      observer.observe(frame);
    }

    window.addEventListener("resize", resizeCanvas);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [state.canvas.ratio]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const renderer = rendererRef.current;

    if (!canvas || !renderer || !canvasMetrics.width || !canvasMetrics.height) {
      return;
    }

    const context = canvas.getContext("2d");
    context.setTransform(canvasMetrics.dpr, 0, 0, canvasMetrics.dpr, 0, 0);
    renderScene(context, canvasMetrics.width, canvasMetrics.height, true, state, renderer);
  }, [canvasMetrics, state]);

  useEffect(() => {
    function handlePointerMove(event) {
      const dragState = dragRef.current;
      const metrics = canvasMetricsRef.current;

      if (!dragState || !metrics.width || !metrics.height) {
        return;
      }

      const canvas = canvasRef.current;

      if (!canvas) {
        return;
      }

      const point = getCanvasPoint(canvas, event, metrics);
      const dx = (point.x - dragState.startX) / metrics.width;
      const dy = (point.y - dragState.startY) / metrics.height;

      const next = clone(stateRef.current);
      const active = getSelectedObject(next);

      if (!active || active.id !== dragState.id || active.type !== dragState.type) {
        return;
      }

      active.item.x = dragState.origin.x + dx;
      active.item.y = dragState.origin.y + dy;
      constrainObject(active.type, active.item);
      markUpdated(next);
      dragState.changed = true;
      stateRef.current = next;
      setState(next);
    }

    function handlePointerUp(event) {
      const dragState = dragRef.current;

      if (!dragState || dragState.pointerId !== event.pointerId) {
        return;
      }

      dragRef.current = null;
      setIsDragging(false);

      if (dragState.changed) {
        pushHistorySnapshot(dragState.snapshot);
        setStatus("对象位置已更新");
      }
    }

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      const tagName = document.activeElement?.tagName;
      const isTypingTarget =
        tagName === "INPUT" || tagName === "TEXTAREA" || document.activeElement?.isContentEditable;
      const isMeta = event.metaKey || event.ctrlKey;

      if (isMeta && event.key.toLowerCase() === "z" && !isTypingTarget) {
        event.preventDefault();
        if (event.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      if (isMeta && event.key.toLowerCase() === "y" && !isTypingTarget) {
        event.preventDefault();
        handleRedo();
        return;
      }

      if (isMeta && event.key.toLowerCase() === "d" && !isTypingTarget) {
        event.preventDefault();
        handleDuplicateSelected();
        return;
      }

      if (!isTypingTarget && (event.key === "Delete" || event.key === "Backspace")) {
        event.preventDefault();
        handleDeleteSelected();
        return;
      }

      if (!isTypingTarget && event.key === "Escape") {
        event.preventDefault();
        commit(
          (next) => {
            if (!next.selection.type) {
              return false;
            }

            next.selection = { type: "", id: "" };
            return true;
          },
          "已取消选中"
        );
        return;
      }

      if (!isTypingTarget && event.key.startsWith("Arrow")) {
        event.preventDefault();
        const step = event.shiftKey ? 0.02 : 0.005;

        if (event.key === "ArrowLeft") {
          handleNudgeSelected(-step, 0);
        } else if (event.key === "ArrowRight") {
          handleNudgeSelected(step, 0);
        } else if (event.key === "ArrowUp") {
          handleNudgeSelected(0, -step);
        } else if (event.key === "ArrowDown") {
          handleNudgeSelected(0, step);
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [canRedo, canUndo]);

  function syncHistoryState() {
    setHistoryState({
      past: historyRef.current.past.length,
      future: historyRef.current.future.length
    });
  }

  function resetHistory() {
    historyRef.current = { past: [], future: [] };
    syncHistoryState();
  }

  function pushHistorySnapshot(snapshot) {
    historyRef.current.past.push(clone(snapshot));

    if (historyRef.current.past.length > HISTORY_LIMIT) {
      historyRef.current.past.shift();
    }

    historyRef.current.future = [];
    syncHistoryState();
  }

  function applyState(nextState) {
    stateRef.current = nextState;
    setState(nextState);
  }

  function commit(mutator, nextStatus, options = {}) {
    const before = clone(stateRef.current);
    const next = clone(before);
    const result = mutator(next, before);

    if (result === false || isSameState(before, next)) {
      return false;
    }

    markUpdated(next);

    if (options.pushHistory !== false) {
      pushHistorySnapshot(before);
    }

    applyState(next);

    if (nextStatus) {
      setStatus(nextStatus);
    }

    return true;
  }

  function replaceState(nextState, nextStatus, options = {}) {
    const before = clone(stateRef.current);
    const prepared = clone(nextState);

    if (isSameState(before, prepared)) {
      return false;
    }

    markUpdated(prepared);

    if (options.pushHistory !== false) {
      pushHistorySnapshot(before);
    }

    applyState(prepared);

    if (nextStatus) {
      setStatus(nextStatus);
    }

    return true;
  }

  function updateSelectedObject(mutator, nextStatus) {
    return commit((next) => {
      const active = getSelectedObject(next);

      if (!active) {
        return false;
      }

      mutator(active.item, active, next);
      constrainObject(active.type, active.item);
      return true;
    }, nextStatus);
  }

  function handleUndo() {
    const previous = historyRef.current.past.pop();

    if (!previous) {
      return;
    }

    historyRef.current.future.push(clone(stateRef.current));
    markUpdated(previous);
    applyState(clone(previous));
    syncHistoryState();
    setStatus("已撤销");
  }

  function handleRedo() {
    const next = historyRef.current.future.pop();

    if (!next) {
      return;
    }

    historyRef.current.past.push(clone(stateRef.current));
    markUpdated(next);
    applyState(clone(next));
    syncHistoryState();
    setStatus("已重做");
  }

  function handleCanvasPointerDown(event) {
    if (!canvasMetrics.width || !rendererRef.current || !canvasRef.current) {
      return;
    }

    const point = getCanvasPoint(canvasRef.current, event, canvasMetrics);
    const hit = hitTest(
      stateRef.current,
      point.x,
      point.y,
      canvasMetrics.width,
      canvasMetrics.height,
      rendererRef.current.measureCanvas
    );

    if (!hit) {
      commit(
        (next) => {
          if (!next.selection.type) {
            return false;
          }

          next.selection = { type: "", id: "" };
          return true;
        },
        "已取消选中",
        { pushHistory: false }
      );
      return;
    }

    const selectionChanged =
      stateRef.current.selection.type !== hit.type || stateRef.current.selection.id !== hit.id;

    if (selectionChanged) {
      const next = clone(stateRef.current);
      next.selection = { type: hit.type, id: hit.id };
      applyState(next);
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      type: hit.type,
      id: hit.id,
      startX: point.x,
      startY: point.y,
      origin: { x: hit.item.x, y: hit.item.y },
      snapshot: clone(stateRef.current),
      changed: false
    };
    setIsDragging(true);
  }

  function handleAddGlassCard() {
    commit((next) => {
      const card = createGlassCard({
        x: 0.22 + next.glassCards.length * 0.03,
        y: 0.22 + next.glassCards.length * 0.03
      });
      next.glassCards.push(card);
      next.selection = { type: "glassCard", id: card.id };
      return true;
    }, "已新增玻璃卡片");
  }

  function handleAddBlob() {
    commit((next) => {
      const blob = createBlob({
        x: 0.48 + (next.blobs.length % 3) * 0.08,
        y: 0.48 + (next.blobs.length % 2) * 0.06,
        color: randomPaletteColor()
      });
      next.blobs.push(blob);
      next.selection = { type: "blob", id: blob.id };
      return true;
    }, "已新增背景光斑");
  }

  function handleAddText() {
    commit((next) => {
      const text = createText({
        x: 0.5,
        y: 0.5 + next.texts.length * 0.05,
        content: `Text ${next.texts.length + 1}`
      });
      next.texts.push(text);
      next.selection = { type: "text", id: text.id };
      return true;
    }, "已新增文字对象");
  }

  function handleTemplateChange(value) {
    replaceState(createTemplateState(value), `模板已切换为「${getTemplateLabel(value)}」`);
  }

  function handleThemeChange(value) {
    commit((next) => {
      applyThemePalette(next, value);
      return true;
    }, `主题已切换为${value === "dark" ? "夜幕" : "白昼"}`);
  }

  function handleRatioChange(value) {
    commit((next) => {
      next.canvas.ratio = value;
      next.canvas.exportSize = EXPORT_SIZE_MAP[value][0];
      return true;
    }, `画布比例已切换为 ${value}`);
  }

  function handleRandomizePalette() {
    commit((next) => {
      randomizePalette(next);
      return true;
    }, "已生成一组新的背景配色");
  }

  function handleResetTemplate() {
    replaceState(createTemplateState(stateRef.current.meta.template || "candy-glow"), "当前模板已重置");
  }

  function handleReorder(direction) {
    commit((next) => reorderSelection(next, direction), "图层顺序已调整");
  }

  function handleDeleteSelected() {
    commit((next) => deleteSelection(next), "对象已删除");
  }

  function handleDuplicateSelected() {
    commit((next) => duplicateSelectedObject(next), "已复制选中对象");
  }

  function handleNudgeSelected(deltaX, deltaY) {
    const label = deltaX !== 0 ? "横向微调" : "纵向微调";
    commit((next) => nudgeSelectedObject(next, deltaX, deltaY), `${label}已应用`);
  }

  function handleCenterSelected(axis) {
    const label =
      axis === "x" ? "已水平居中" : axis === "y" ? "已垂直居中" : "已居中到画布";
    commit((next) => centerSelectedObject(next, axis), label);
  }

  function handleFillSelectedCard() {
    updateSelectedObject((item) => {
      item.x = 0;
      item.y = 0;
      item.w = 1;
      item.h = 1;
    }, "卡片已铺满当前画布");
  }

  async function handleExportPng() {
    try {
      if (!rendererRef.current) {
        setStatus("渲染器尚未就绪");
        return;
      }

      const [width, height] = stateRef.current.canvas.exportSize.split("x").map(Number);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");

      renderScene(context, width, height, false, stateRef.current, rendererRef.current);

      const blob = await canvasToBlob(canvas, "image/png");
      downloadBlob(
        blob,
        `frosted-wallpaper-${stateRef.current.canvas.ratio.replace(":", "x")}.png`
      );
      setStatus("PNG 已导出");
    } catch {
      setStatus("PNG 导出失败");
    }
  }

  function handleSaveConfig() {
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

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  function handleImportFile(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        replaceState(normalizeState(parsed), "配置已导入");
      } catch {
        setStatus("配置文件无效");
      } finally {
        event.target.value = "";
      }
    };

    reader.readAsText(file);
  }

  const selectionLabel = selected ? OBJECT_LABELS[selected.type] : "未选择";

  return (
    <>
      <div className="studio-shell">
        <aside className="control-sidebar">
          <div className="sidebar-header">
            <p className="eyebrow">Frosted Wallpaper Lab</p>
            <h1>毛玻璃壁纸生成器</h1>
            <p className="sidebar-copy">
              Canvas 预览与导出共用同一套渲染逻辑，支持模板、拖拽、多对象编辑，以及 PNG /
              JSON 导入导出。
            </p>
          </div>

          <section className="panel-section">
            <div className="section-title">
              <h2>画布</h2>
              <span className="value-chip">{state.canvas.ratio}</span>
            </div>

            <label className="field">
              <span>模板</span>
              <select value={state.meta.template} onChange={(event) => handleTemplateChange(event.target.value)}>
                {TEMPLATE_OPTIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="field-grid">
              <label className="field">
                <span>主题</span>
                <select value={state.canvas.theme} onChange={(event) => handleThemeChange(event.target.value)}>
                  {THEME_OPTIONS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>比例</span>
                <select value={state.canvas.ratio} onChange={(event) => handleRatioChange(event.target.value)}>
                  {RATIO_OPTIONS.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="field-grid">
              <label className="field">
                <span>背景起点</span>
                <input
                  type="color"
                  value={state.canvas.gradientStart}
                  onChange={(event) =>
                    commit((next) => {
                      next.canvas.gradientStart = event.target.value;
                      return true;
                    })
                  }
                />
              </label>

              <label className="field">
                <span>背景终点</span>
                <input
                  type="color"
                  value={state.canvas.gradientEnd}
                  onChange={(event) =>
                    commit((next) => {
                      next.canvas.gradientEnd = event.target.value;
                      return true;
                    })
                  }
                />
              </label>
            </div>

            <label className="field">
              <span>画布圆角</span>
              <input
                type="number"
                min="0"
                max="140"
                step="1"
                value={state.canvas.cornerRadius}
                onChange={(event) =>
                  commit((next) => {
                    next.canvas.cornerRadius = clampNumberValue(event.target.value, 0, 140, 26);
                    return true;
                  })
                }
              />
            </label>
          </section>

          <section className="panel-section">
            <div className="section-title">
              <h2>图层</h2>
              <span className="value-chip">{layerEntries.length}</span>
            </div>

            <div className="layer-list">
              {layerEntries.length === 0 ? (
                <p className="empty-state">当前模板还没有可编辑对象。</p>
              ) : (
                layerEntries.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    className={`layer-item${
                      state.selection.type === entry.type && state.selection.id === entry.id
                        ? " is-active"
                        : ""
                    }`}
                    onClick={() => {
                      const next = clone(stateRef.current);
                      next.selection = { type: entry.type, id: entry.id };
                      applyState(next);
                    }}
                  >
                    <strong>{entry.label}</strong>
                    <span>{entry.detail}</span>
                  </button>
                ))
              )}
            </div>
          </section>

          <section className="panel-section">
            <div className="section-title">
              <h2>选中对象</h2>
              <span className="value-chip">{selectionLabel}</span>
            </div>

            <div className="object-actions">
              <button
                type="button"
                className="secondary-btn"
                disabled={!selected || selected.index >= selected.collection.length - 1}
                onClick={() => handleReorder(1)}
              >
                前移
              </button>
              <button
                type="button"
                className="secondary-btn"
                disabled={!selected || selected.index <= 0}
                onClick={() => handleReorder(-1)}
              >
                后移
              </button>
              <button type="button" className="secondary-btn" disabled={!selected} onClick={handleDuplicateSelected}>
                复制
              </button>
              <button type="button" className="danger-btn" disabled={!selected} onClick={handleDeleteSelected}>
                删除
              </button>
            </div>

            {selected && (
              <div className="quick-actions">
                <button type="button" className="pill-btn" onClick={() => handleCenterSelected("x")}>
                  水平居中
                </button>
                <button type="button" className="pill-btn" onClick={() => handleCenterSelected("y")}>
                  垂直居中
                </button>
                <button type="button" className="pill-btn" onClick={() => handleCenterSelected("both")}>
                  画布居中
                </button>
              </div>
            )}

            {!selected && (
              <div className="empty-state">
                点击右侧画布中的对象，或在顶部工具栏中新增一个对象进行编辑。
              </div>
            )}

            {selected?.type === "glassCard" && (
              <div className="control-group">
                <h3>玻璃卡片</h3>
                <div className="object-actions">
                  <button type="button" className="secondary-btn" onClick={handleFillSelectedCard}>
                    铺满当前画布
                  </button>
                </div>
                <div className="field-grid">
                  <NumberField
                    label="X"
                    value={formatPercent(selected.item.x)}
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.x = Number(value) / 100;
                      })
                    }
                  />
                  <NumberField
                    label="Y"
                    value={formatPercent(selected.item.y)}
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.y = Number(value) / 100;
                      })
                    }
                  />
                </div>
                <div className="field-grid">
                  <NumberField
                    label="宽度"
                    value={formatPercent(selected.item.w)}
                    min="5"
                    max="100"
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.w = Number(value) / 100;
                      })
                    }
                  />
                  <NumberField
                    label="高度"
                    value={formatPercent(selected.item.h)}
                    min="5"
                    max="100"
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.h = Number(value) / 100;
                      })
                    }
                  />
                </div>
                <div className="field-grid">
                  <NumberField
                    label="圆角"
                    value={selected.item.radius}
                    min="0"
                    max="120"
                    step="1"
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.radius = Number(value);
                      })
                    }
                  />
                  <NumberField
                    label="模糊"
                    value={selected.item.blur}
                    min="0"
                    max="60"
                    step="1"
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.blur = Number(value);
                      })
                    }
                  />
                </div>
                <div className="field-grid">
                  <NumberField
                    label="透明度"
                    value={selected.item.opacity.toFixed(2)}
                    min="0"
                    max="1"
                    step="0.01"
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.opacity = Number(value);
                      })
                    }
                  />
                  <NumberField
                    label="阴影强度"
                    value={selected.item.shadowOpacity.toFixed(2)}
                    min="0"
                    max="1"
                    step="0.01"
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.shadowOpacity = Number(value);
                      })
                    }
                  />
                </div>
                <div className="field-grid">
                  <label className="field field-toggle">
                    <span>显示边框</span>
                    <input
                      type="checkbox"
                      checked={selected.item.borderEnabled}
                      onChange={(event) =>
                        updateSelectedObject((item) => {
                          item.borderEnabled = event.target.checked;
                        })
                      }
                    />
                  </label>
                  <NumberField
                    label="边框透明度"
                    value={selected.item.borderOpacity.toFixed(2)}
                    min="0"
                    max="1"
                    step="0.01"
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.borderOpacity = Number(value);
                      })
                    }
                  />
                </div>
              </div>
            )}

            {selected?.type === "blob" && (
              <div className="control-group">
                <h3>背景光斑</h3>
                <div className="field-grid">
                  <NumberField
                    label="X"
                    value={formatPercent(selected.item.x)}
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.x = Number(value) / 100;
                      })
                    }
                  />
                  <NumberField
                    label="Y"
                    value={formatPercent(selected.item.y)}
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.y = Number(value) / 100;
                      })
                    }
                  />
                </div>
                <div className="field-grid">
                  <NumberField
                    label="宽度"
                    value={formatPercent(selected.item.w)}
                    min="4"
                    max="120"
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.w = Number(value) / 100;
                      })
                    }
                  />
                  <NumberField
                    label="高度"
                    value={formatPercent(selected.item.h)}
                    min="4"
                    max="120"
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.h = Number(value) / 100;
                      })
                    }
                  />
                </div>
                <div className="field-grid">
                  <label className="field">
                    <span>颜色</span>
                    <input
                      type="color"
                      value={selected.item.color}
                      onChange={(event) =>
                        updateSelectedObject((item) => {
                          item.color = event.target.value;
                        })
                      }
                    />
                  </label>
                  <NumberField
                    label="透明度"
                    value={selected.item.opacity.toFixed(2)}
                    min="0"
                    max="1"
                    step="0.01"
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.opacity = Number(value);
                      })
                    }
                  />
                </div>
                <NumberField
                  label="模糊半径"
                  value={selected.item.blur}
                  min="0"
                  max="180"
                  step="1"
                  onChange={(value) =>
                    updateSelectedObject((item) => {
                      item.blur = Number(value);
                    })
                  }
                />
              </div>
            )}

            {selected?.type === "text" && (
              <div className="control-group">
                <h3>文字</h3>
                <label className="field">
                  <span>内容</span>
                  <textarea
                    rows="3"
                    value={selected.item.content}
                    onChange={(event) =>
                      updateSelectedObject((item) => {
                        item.content = event.target.value;
                      })
                    }
                  />
                </label>
                <div className="field-grid">
                  <NumberField
                    label="X"
                    value={formatPercent(selected.item.x)}
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.x = Number(value) / 100;
                      })
                    }
                  />
                  <NumberField
                    label="Y"
                    value={formatPercent(selected.item.y)}
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.y = Number(value) / 100;
                      })
                    }
                  />
                </div>
                <div className="field-grid">
                  <NumberField
                    label="字号"
                    value={selected.item.size}
                    min="8"
                    max="160"
                    step="1"
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.size = Number(value);
                      })
                    }
                  />
                  <NumberField
                    label="透明度"
                    value={selected.item.opacity.toFixed(2)}
                    min="0"
                    max="1"
                    step="0.01"
                    onChange={(value) =>
                      updateSelectedObject((item) => {
                        item.opacity = Number(value);
                      })
                    }
                  />
                </div>
                <div className="field-grid">
                  <label className="field">
                    <span>颜色</span>
                    <input
                      type="color"
                      value={selected.item.color}
                      onChange={(event) =>
                        updateSelectedObject((item) => {
                          item.color = event.target.value;
                        })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>对齐</span>
                    <select
                      value={selected.item.align}
                      onChange={(event) =>
                        updateSelectedObject((item) => {
                          item.align = event.target.value;
                        })
                      }
                    >
                      {TEXT_ALIGN_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            )}
          </section>

          <section className="panel-section">
            <div className="section-title">
              <h2>保存与导出</h2>
              <span className="value-chip">PNG / JSON</span>
            </div>

            <label className="field">
              <span>导出尺寸</span>
              <select
                value={state.canvas.exportSize}
                onChange={(event) =>
                  commit((next) => {
                    next.canvas.exportSize = event.target.value;
                    return true;
                  })
                }
              >
                {exportOptions.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>

            <div className="stack-actions">
              <button type="button" className="primary-btn" onClick={handleExportPng}>
                导出 PNG
              </button>
              <button type="button" className="secondary-btn" onClick={handleSaveConfig}>
                导出配置 JSON
              </button>
              <button type="button" className="secondary-btn" onClick={handleImportClick}>
                导入配置
              </button>
            </div>

            <p className="status-text">{status}</p>
          </section>

          <section className="panel-section">
            <div className="section-title">
              <h2>快捷键</h2>
              <span className="value-chip">效率</span>
            </div>
            <div className="shortcut-list">
              <span>
                <kbd>Ctrl</kbd> / <kbd>Cmd</kbd> + <kbd>Z</kbd> 撤销
              </span>
              <span>
                <kbd>Ctrl</kbd> / <kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd> 重做
              </span>
              <span>
                <kbd>Ctrl</kbd> / <kbd>Cmd</kbd> + <kbd>D</kbd> 复制对象
              </span>
              <span>
                <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> 微调位置，按住 <kbd>Shift</kbd>{" "}
                加大步长
              </span>
            </div>
          </section>
        </aside>

        <main className="workspace">
          <header className="topbar">
            <div className="toolbar-group">
              <button type="button" className="toolbar-btn" onClick={handleAddGlassCard}>
                新建玻璃卡片
              </button>
              <button type="button" className="toolbar-btn" onClick={handleAddText}>
                新建文字
              </button>
              <button type="button" className="toolbar-btn" onClick={handleAddBlob}>
                新建光斑
              </button>
            </div>

            <div className="toolbar-group">
              <button type="button" className="toolbar-btn" disabled={!canUndo} onClick={handleUndo}>
                撤销
              </button>
              <button type="button" className="toolbar-btn" disabled={!canRedo} onClick={handleRedo}>
                重做
              </button>
              <button type="button" className="toolbar-btn" onClick={handleRandomizePalette}>
                随机配色
              </button>
              <button type="button" className="toolbar-btn" onClick={handleResetTemplate}>
                重置模板
              </button>
            </div>
          </header>

          <section className="workspace-meta">
            <article className="meta-card">
              <span>当前模板</span>
              <strong>{getTemplateLabel(state.meta.template)}</strong>
            </article>
            <article className="meta-card">
              <span>对象总数</span>
              <strong>{layerEntries.length}</strong>
            </article>
            <article className="meta-card">
              <span>导出尺寸</span>
              <strong>{state.canvas.exportSize}</strong>
            </article>
            <article className="meta-card">
              <span>历史记录</span>
              <strong>
                {historyState.past} / {historyState.future}
              </strong>
            </article>
          </section>

          <section className="canvas-stage">
            <div ref={frameRef} className="canvas-frame">
              <canvas
                ref={canvasRef}
                className={isDragging ? "is-dragging" : ""}
                onPointerDown={handleCanvasPointerDown}
              />
            </div>

            <div className="canvas-footer">
              <p className="canvas-hint">
                直接拖拽画布中的对象即可调整位置。支持撤销、重做、复制、键盘微调和快速居中。
              </p>
              <span className="value-chip status-chip">{status}</span>
            </div>
          </section>
        </main>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={handleImportFile}
      />
    </>
  );
}

function NumberField({ label, value, onChange, min = "0", max = "100", step = "0.1" }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function getTemplateLabel(value) {
  return TEMPLATE_OPTIONS.find((item) => item.value === value)?.label || "自定义模板";
}

function getCanvasPoint(canvas, event, metrics) {
  const rect = canvas.getBoundingClientRect();

  return {
    x: ((event.clientX - rect.left) / rect.width) * metrics.width,
    y: ((event.clientY - rect.top) / rect.height) * metrics.height
  };
}

function clampNumberValue(value, min, max, fallback) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, numericValue));
}

function isSameState(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}
