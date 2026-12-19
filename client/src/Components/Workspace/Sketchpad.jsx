import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  DocumentArrowDownIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

const COLORS = [
  { name: "Emerald", value: "#34d399" },
  { name: "Violet", value: "#a78bfa" },
  { name: "Amber", value: "#fbbf24" },
  { name: "Rose", value: "#fb7185" },
  { name: "Slate", value: "#e2e8f0" },
];

function drawStrokes(ctx, strokes, width, height) {
  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const stroke of strokes || []) {
    if (!stroke.points?.length) continue;
    ctx.save();
    ctx.globalCompositeOperation = stroke.eraser ? "destination-out" : "source-over";
    ctx.strokeStyle = stroke.color || "#34d399";
    ctx.lineWidth = stroke.width || 3;
    ctx.beginPath();
    stroke.points.forEach((point, index) => {
      const x = point.x * width;
      const y = point.y * height;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    if (stroke.points.length === 1) {
      const point = stroke.points[0];
      ctx.lineTo(point.x * width + 0.1, point.y * height + 0.1);
    }
    ctx.stroke();
    ctx.restore();
  }
}

export default function Sketchpad({ strokes, onChange, onActivity, problemTitle }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const drawingRef = useRef(null);
  const [color, setColor] = useState(COLORS[0].value);
  const [width, setWidth] = useState(3);
  const [eraser, setEraser] = useState(false);
  const [showTemplate, setShowTemplate] = useState(false);
  const [redoStack, setRedoStack] = useState([]);
  const safeStrokes = useMemo(
    () => (Array.isArray(strokes) ? strokes : []),
    [strokes]
  );

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * ratio));
    canvas.height = Math.max(1, Math.floor(rect.height * ratio));
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawStrokes(ctx, safeStrokes, rect.width, rect.height);
  }, [safeStrokes]);

  useEffect(() => {
    redraw();
    const observer = new ResizeObserver(redraw);
    if (wrapRef.current) observer.observe(wrapRef.current);
    return () => observer.disconnect();
  }, [redraw]);

  const pointFromEvent = (event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    };
  };

  const commit = (next) => {
    setRedoStack([]);
    onChange(next.slice(-500));
  };

  const startDrawing = (event) => {
    event.preventDefault();
    canvasRef.current.setPointerCapture(event.pointerId);
    drawingRef.current = {
      color,
      width: eraser ? width * 4 : width,
      eraser,
      points: [pointFromEvent(event)],
    };
  };

  const moveDrawing = (event) => {
    if (!drawingRef.current) return;
    onActivity?.();
    const point = pointFromEvent(event);
    const points = drawingRef.current.points;
    const last = points[points.length - 1];
    if (Math.hypot(point.x - last.x, point.y - last.y) < 0.0015) return;
    points.push(point);
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    const ratio = window.devicePixelRatio || 1;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawStrokes(ctx, [...safeStrokes, drawingRef.current], rect.width, rect.height);
  };

  const finishDrawing = () => {
    if (!drawingRef.current) return;
    commit([...safeStrokes, drawingRef.current]);
    drawingRef.current = null;
  };

  const undo = () => {
    if (!safeStrokes.length) return;
    setRedoStack((stack) => [safeStrokes[safeStrokes.length - 1], ...stack]);
    onChange(safeStrokes.slice(0, -1));
  };

  const redo = () => {
    if (!redoStack.length) return;
    const [next, ...rest] = redoStack;
    setRedoStack(rest);
    onChange([...safeStrokes, next]);
  };

  const exportPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1000;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0b0f14";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(148,163,184,0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }
    drawStrokes(ctx, safeStrokes, canvas.width, canvas.height);
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `${problemTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-sketch.png`;
    link.click();
  };

  const toolClass = (active) =>
    `rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
      active
        ? "border-emerald-700 bg-emerald-950/60 text-emerald-200"
        : "border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-900"
    }`;

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#0b0f14]">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 px-3 py-2">
        <span className="mr-1 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
          <PencilIcon className="h-4 w-4 text-emerald-400" /> Sketchpad
        </span>
        <div className="flex items-center gap-1" aria-label="Pen colour">
          {COLORS.map((option) => (
            <button
              key={option.value}
              type="button"
              title={option.name}
              onClick={() => { setColor(option.value); setEraser(false); }}
              className={`h-6 w-6 rounded-full border-2 transition ${
                color === option.value && !eraser ? "border-white" : "border-slate-700"
              }`}
              style={{ backgroundColor: option.value }}
            />
          ))}
        </div>
        <select
          value={width}
          onChange={(event) => setWidth(Number(event.target.value))}
          className="rounded-lg border border-slate-800 bg-slate-950 px-2 py-1.5 text-xs text-slate-200"
          aria-label="Pen width"
        >
          <option value={2}>Fine</option>
          <option value={3}>Medium</option>
          <option value={5}>Bold</option>
        </select>
        <button type="button" onClick={() => setEraser((value) => !value)} className={toolClass(eraser)}>
          Eraser
        </button>
        <button type="button" onClick={() => setShowTemplate((value) => !value)} className={toolClass(showTemplate)}>
          Planning guide
        </button>
        <span className="flex-1" />
        <button type="button" onClick={undo} disabled={!safeStrokes.length} className={`${toolClass(false)} disabled:opacity-40`} title="Undo">
          <ArrowUturnLeftIcon className="h-4 w-4" />
        </button>
        <button type="button" onClick={redo} disabled={!redoStack.length} className={`${toolClass(false)} disabled:opacity-40`} title="Redo">
          <ArrowUturnRightIcon className="h-4 w-4" />
        </button>
        <button type="button" onClick={exportPng} className={toolClass(false)} title="Export PNG">
          <DocumentArrowDownIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => commit([])}
          disabled={!safeStrokes.length}
          className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-red-900 hover:text-red-200 disabled:opacity-40"
          title="Clear sketch"
        >
          <TrashIcon className="h-4 w-4" />
        </button>
      </div>

      <div ref={wrapRef} className="sketch-grid relative min-h-0 flex-1 overflow-hidden">
        {showTemplate && (
          <div className="pointer-events-none absolute inset-0 grid grid-cols-3 gap-3 p-4 text-[11px] font-medium uppercase tracking-wider text-slate-600">
            {["Input", "Pattern", "Edge cases", "Dry run", "Invariant", "Complexity"].map((label) => (
              <div key={label} className="rounded-xl border border-dashed border-slate-800 p-3">
                {label}
              </div>
            ))}
          </div>
        )}
        {!safeStrokes.length && !showTemplate && (
          <p className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center text-sm text-slate-600">
            Sketch the array, map, pointers, or tree here. It autosaves with this problem.
          </p>
        )}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 touch-none"
          style={{ cursor: eraser ? "cell" : "crosshair" }}
          onPointerDown={startDrawing}
          onPointerMove={moveDrawing}
          onPointerUp={finishDrawing}
          onPointerCancel={finishDrawing}
          onPointerLeave={finishDrawing}
        />
      </div>
    </div>
  );
}
