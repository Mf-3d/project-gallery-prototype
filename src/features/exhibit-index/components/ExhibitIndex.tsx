import { useEffect, useRef, useState } from "react";
import { exhibits } from "../../../shared/data/loadExhibits";
import { ExhibitIndexViewSwitch } from "./ExhibitIndexViewSwitch";
import { ExhibitIndexList } from "./ExhibitIndexList";
import { ExhibitIndexGrid } from "./ExhibitIndexGrid";
import "./ExhibitIndex.css";
import { ExhibitIndexPreview } from "./ExhibitIndexPreview";

type ExhibitIndexView = "list" | "icon";

export function ExhibitIndex(): React.JSX.Element {
  const [previewWidth, setPreviewWidth] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const [view, setView] = useState<ExhibitIndexView>("list");
  const [selectedExhibitId, setSelectedExhibitId] = useState<string | null>(null);
  const [hoveredExhibitId, setHoveredExhibitId] = useState<string | null>(null);
  const [previewPosition, setPreviewPosition] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const galleryExhibits = exhibits.filter((exhibit) => exhibit.models.gallery !== undefined);
  const hoveredExhibit = galleryExhibits.find((exhibit) => exhibit.id === hoveredExhibitId) ?? null;

  const handleHover = (id: string | null, position?: number): void => {
    setHoveredExhibitId(id);
    setPreviewPosition(position ?? null);
  };

  useEffect(() => {
    const element = containerRef.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width);
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const halfPreviewWidth = previewWidth / 2;
  const padding = 8;

  const clampedPosition =
    previewPosition === null
      ? null
      : Math.min(
          Math.max(previewPosition, halfPreviewWidth + padding),
          containerWidth - halfPreviewWidth - padding
        );

  return (
    <div className="exhibit-index" ref={containerRef}>
      <ExhibitIndexPreview
        exhibit={hoveredExhibit}
        position={clampedPosition}
        onWidthChange={setPreviewWidth}
      />

      <div className="exhibit-index-content">
        {view === "list" ? (
          <ExhibitIndexList
            exhibits={galleryExhibits}
            selectedExhibitId={selectedExhibitId}
            onSelect={setSelectedExhibitId}
            onHover={handleHover}
          />
        ) : (
          <ExhibitIndexGrid
            exhibits={galleryExhibits}
            selectedExhibitId={selectedExhibitId}
            onSelect={setSelectedExhibitId}
            onHover={handleHover}
          />
        )}
      </div>

      <div className="exhibit-index-toolbar">
        <ExhibitIndexViewSwitch view={view} onChange={setView} />
      </div>
    </div>
  );
}
