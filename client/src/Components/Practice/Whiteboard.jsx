import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import {
  Excalidraw,
  convertToExcalidrawElements,
  exportToBlob,
} from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";

// Excalidraw gives us the full hand-drawn toolset (pen, shapes, arrows,
// text, eraser, move, undo/redo, colors). This wrapper adds:
//  - debounced auto-save of the element list to the parent
//  - a DSA planning template
//  - PNG export
//  - applying a collaborator's board without echoing it back

const TEMPLATE = [
  { type: "rectangle", x: 40, y: 40, width: 220, height: 90, label: { text: "Input / examples" } },
  { type: "rectangle", x: 340, y: 40, width: 220, height: 90, label: { text: "Pattern / idea" } },
  { type: "rectangle", x: 640, y: 40, width: 220, height: 90, label: { text: "Edge cases" } },
  { type: "rectangle", x: 190, y: 230, width: 220, height: 90, label: { text: "Dry run" } },
  { type: "rectangle", x: 490, y: 230, width: 220, height: 90, label: { text: "Complexity" } },
  { type: "arrow", x: 260, y: 85, points: [[0, 0], [80, 0]] },
  { type: "arrow", x: 560, y: 85, points: [[0, 0], [80, 0]] },
  { type: "arrow", x: 450, y: 130, points: [[0, 0], [-60, 100]] },
  { type: "arrow", x: 410, y: 275, points: [[0, 0], [80, 0]] },
];

const Whiteboard = forwardRef(function Whiteboard(
  { initialElements, onBoardChange, remoteBoard },
  ref
) {
  const apiRef = useRef(null);
  const saveTimer = useRef(null);
  const suppressUntil = useRef(0);
  const lastSent = useRef("");

  const handleChange = useCallback(
    (elements) => {
      if (Date.now() < suppressUntil.current) return;
      const live = elements.filter((el) => !el.isDeleted);
      const serialized = JSON.stringify(live);
      if (serialized === lastSent.current) return;
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        lastSent.current = serialized;
        onBoardChange(live);
      }, 600);
    },
    [onBoardChange]
  );

  // Apply a board received from a room collaborator.
  useEffect(() => {
    if (!remoteBoard?.elements || !apiRef.current) return;
    suppressUntil.current = Date.now() + 800;
    lastSent.current = JSON.stringify(remoteBoard.elements);
    apiRef.current.updateScene({ elements: remoteBoard.elements });
  }, [remoteBoard]);

  useImperativeHandle(ref, () => ({
    addTemplate() {
      if (!apiRef.current) return;
      const current = apiRef.current.getSceneElements();
      const template = convertToExcalidrawElements(TEMPLATE);
      apiRef.current.updateScene({ elements: [...current, ...template] });
    },
    clear() {
      apiRef.current?.updateScene({ elements: [] });
    },
    async exportPng(problemId) {
      if (!apiRef.current) return;
      const elements = apiRef.current.getSceneElements();
      if (!elements.length) return;
      const blob = await exportToBlob({
        elements,
        appState: { ...apiRef.current.getAppState(), exportBackground: true },
        files: apiRef.current.getFiles(),
        mimeType: "image/png",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${problemId}-whiteboard.png`;
      link.click();
      URL.revokeObjectURL(url);
    },
    /** Plain-text summary of the sketch for the AI coach. */
    summarize() {
      if (!apiRef.current) return "";
      const elements = apiRef.current
        .getSceneElements()
        .filter((el) => !el.isDeleted);
      const texts = elements
        .filter((el) => el.type === "text" && el.text?.trim())
        .map((el) => el.text.trim());
      const counts = elements.reduce((acc, el) => {
        acc[el.type] = (acc[el.type] || 0) + 1;
        return acc;
      }, {});
      const shapes = Object.entries(counts)
        .map(([type, n]) => `${n} ${type}`)
        .join(", ");
      return [shapes && `Sketch contains: ${shapes}.`, ...texts]
        .filter(Boolean)
        .join("\n")
        .slice(0, 2000);
    },
  }));

  return (
    <div className="h-full w-full [&_.excalidraw]:rounded-b-xl">
      <Excalidraw
        excalidrawAPI={(api) => {
          apiRef.current = api;
        }}
        initialData={{
          elements: initialElements || [],
          appState: { theme: "dark", viewBackgroundColor: "#111827" },
        }}
        theme="dark"
        onChange={handleChange}
        UIOptions={{
          canvasActions: { loadScene: false, saveToActiveFile: false },
        }}
      />
    </div>
  );
});

export default Whiteboard;
