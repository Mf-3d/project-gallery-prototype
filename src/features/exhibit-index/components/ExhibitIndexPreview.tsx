import { useEffect, useRef } from "react";
import type { Exhibit } from "../../../shared/domain/exhibits/Exhibit";

type ExhibitIndexPreviewProps = {
  exhibit: Exhibit | null;
  position: number | null;
  onWidthChange: (width: number) => void;
};

export function ExhibitIndexPreview({
  exhibit,
  position,
  onWidthChange,
}: ExhibitIndexPreviewProps): React.JSX.Element | null {
  const previewRef = useRef<HTMLDivElement>(null);

  const isVisible = exhibit !== null && position !== null;

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    const element = previewRef.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(() => {
      onWidthChange(element.getBoundingClientRect().width);
    });

    observer.observe(element);
    onWidthChange(element.getBoundingClientRect().width);

    return () => observer.disconnect();
  }, [isVisible, onWidthChange]);

  if (!exhibit || position === null) {
    return null;
  }

  return (
    <div ref={previewRef} className="exhibit-index-preview" style={{ left: `${position}px` }}>
      <h3>{exhibit.title}</h3>
      <p>{exhibit.description}</p>
    </div>
  );
}
