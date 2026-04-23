"use client";

import { useEffect } from "react";
import { renderScene } from "../../lib/generator-renderer";

export default function CanvasViewport({
  canvasMetrics,
  canvasRef,
  frameRef,
  isDragging,
  onPointerDown,
  rendererReady,
  rendererRef,
  state,
  status
}) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const renderer = rendererRef.current;

    if (!canvas || !renderer || !canvasMetrics.width || !canvasMetrics.height) {
      return;
    }

    const context = canvas.getContext("2d");
    context.setTransform(canvasMetrics.dpr, 0, 0, canvasMetrics.dpr, 0, 0);
    renderScene(context, canvasMetrics.width, canvasMetrics.height, true, state, renderer);
  }, [canvasMetrics, canvasRef, rendererReady, rendererRef, state]);

  return (
    <section className="canvas-stage">
      <div ref={frameRef} className="canvas-frame">
        <canvas
          ref={canvasRef}
          className={isDragging ? "is-dragging" : ""}
          onPointerDown={onPointerDown}
        />
      </div>

      <div className="canvas-footer">
        <p className="canvas-hint">
          直接拖拽画布中的对象即可调整位置。支持撤销、重做、复制、键盘微调和快速居中。
        </p>
        <span className="value-chip status-chip">{status}</span>
      </div>
    </section>
  );
}
