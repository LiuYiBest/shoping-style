"use client";

import { useEffect, useRef, useState } from "react";
import { clone, constrainObject, getSelectedObject } from "../lib/generator-state";
import { getCanvasSize, hitTest } from "../lib/generator-renderer";

export function useCanvasInteractions({
  ratioKey,
  stateRef,
  canvasRef,
  frameRef,
  rendererRef,
  actions
}) {
  const [canvasMetrics, setCanvasMetrics] = useState({ width: 0, height: 0, dpr: 1 });
  const [isDragging, setIsDragging] = useState(false);

  const canvasMetricsRef = useRef(canvasMetrics);
  const dragRef = useRef(null);

  useEffect(() => {
    canvasMetricsRef.current = canvasMetrics;
  }, [canvasMetrics]);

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
  }, [canvasRef, frameRef, ratioKey, stateRef]);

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

      const nextState = clone(stateRef.current);
      const active = getSelectedObject(nextState);

      if (!active || active.id !== dragState.id || active.type !== dragState.type) {
        return;
      }

      active.item.x = dragState.origin.x + dx;
      active.item.y = dragState.origin.y + dy;
      constrainObject(active.type, active.item);
      dragState.changed = true;
      actions.applyTransientState(nextState, { markAsUpdated: true, transition: true });
    }

    function handlePointerUp(event) {
      const dragState = dragRef.current;

      if (!dragState || dragState.pointerId !== event.pointerId) {
        return;
      }

      dragRef.current = null;
      setIsDragging(false);

      if (dragState.changed) {
        actions.pushHistorySnapshot(dragState.snapshot);
        actions.setStatus("对象位置已更新");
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
  }, [actions, canvasRef, stateRef]);

  useEffect(() => {
    function handleKeyDown(event) {
      const tagName = document.activeElement?.tagName;
      const isTypingTarget =
        tagName === "INPUT" || tagName === "TEXTAREA" || document.activeElement?.isContentEditable;
      const isMeta = event.metaKey || event.ctrlKey;

      if (isMeta && event.key.toLowerCase() === "z" && !isTypingTarget) {
        event.preventDefault();
        if (event.shiftKey) {
          actions.redo();
        } else {
          actions.undo();
        }
        return;
      }

      if (isMeta && event.key.toLowerCase() === "y" && !isTypingTarget) {
        event.preventDefault();
        actions.redo();
        return;
      }

      if (isMeta && event.key.toLowerCase() === "d" && !isTypingTarget) {
        event.preventDefault();
        actions.duplicateSelected();
        return;
      }

      if (!isTypingTarget && (event.key === "Delete" || event.key === "Backspace")) {
        event.preventDefault();
        actions.deleteSelected();
        return;
      }

      if (!isTypingTarget && event.key === "Escape") {
        event.preventDefault();
        actions.clearSelection();
        return;
      }

      if (!isTypingTarget && event.key.startsWith("Arrow")) {
        event.preventDefault();
        const step = event.shiftKey ? 0.02 : 0.005;

        if (event.key === "ArrowLeft") {
          actions.nudgeSelected(-step, 0);
        } else if (event.key === "ArrowRight") {
          actions.nudgeSelected(step, 0);
        } else if (event.key === "ArrowUp") {
          actions.nudgeSelected(0, -step);
        } else if (event.key === "ArrowDown") {
          actions.nudgeSelected(0, step);
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [actions]);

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
      if (stateRef.current.selection.type) {
        const nextState = clone(stateRef.current);
        nextState.selection = { type: "", id: "" };
        actions.applyTransientState(nextState, { markAsUpdated: false, transition: false });
        actions.setStatus("已取消选中");
      }
      return;
    }

    const selectionChanged =
      stateRef.current.selection.type !== hit.type || stateRef.current.selection.id !== hit.id;

    if (selectionChanged) {
      actions.selectObject(hit.type, hit.id);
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

  return {
    canvasMetrics,
    isDragging,
    handleCanvasPointerDown
  };
}

function getCanvasPoint(canvas, event, metrics) {
  const rect = canvas.getBoundingClientRect();

  return {
    x: ((event.clientX - rect.left) / rect.width) * metrics.width,
    y: ((event.clientY - rect.top) / rect.height) * metrics.height
  };
}
