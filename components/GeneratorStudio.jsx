"use client";

import { useEffect, useRef, useState } from "react";
import CanvasViewport from "./editor/CanvasViewport";
import EditorSidebar from "./editor/EditorSidebar";
import EditorToolbar from "./editor/EditorToolbar";
import { useCanvasInteractions } from "../hooks/useCanvasInteractions";
import { useEditorState } from "../hooks/useEditorState";
import { createRendererCaches } from "../lib/generator-renderer";
import { getTemplateLabel } from "../lib/generator-state";

export default function GeneratorStudio() {
  const frameRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const rendererRef = useRef(null);
  const [rendererReady, setRendererReady] = useState(false);

  const {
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
  } = useEditorState();

  const { canvasMetrics, isDragging, handleCanvasPointerDown } = useCanvasInteractions({
    ratioKey: state.canvas.ratio,
    stateRef,
    canvasRef,
    frameRef,
    rendererRef,
    actions
  });

  useEffect(() => {
    rendererRef.current = createRendererCaches();
    setRendererReady(Boolean(rendererRef.current));
  }, []);

  async function handleImportFile(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    await actions.importConfig(file);
    event.target.value = "";
  }

  const sidebarActions = {
    ...actions,
    TEMPLATE_OPTIONS,
    exportPngFromSidebar: () => actions.exportPng(rendererRef.current)
  };

  return (
    <>
      <div className="studio-shell">
        <EditorSidebar
          actions={sidebarActions}
          exportOptions={exportOptions}
          formatPercent={formatPercent}
          layerEntries={layerEntries}
          onImportClick={() => fileInputRef.current?.click()}
          selected={selected}
          selectionLabel={selectionLabel}
          state={state}
          status={status}
        />

        <main className="workspace">
          <EditorToolbar canUndo={canUndo} canRedo={canRedo} actions={actions} />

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

          <CanvasViewport
            canvasMetrics={canvasMetrics}
            canvasRef={canvasRef}
            frameRef={frameRef}
            isDragging={isDragging}
            onPointerDown={handleCanvasPointerDown}
            rendererReady={rendererReady}
            rendererRef={rendererRef}
            state={state}
            status={status}
          />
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
