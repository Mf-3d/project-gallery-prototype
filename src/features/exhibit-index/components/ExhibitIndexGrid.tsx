import type { Exhibit } from "../../../shared/domain/exhibits/Exhibit";

type ExhibitIndexGridProps = {
  exhibits: Exhibit[];
  selectedExhibitId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null, position?: number) => void;
};

export function ExhibitIndexGrid({
  exhibits,
  selectedExhibitId,
  onSelect,
  onHover,
}: ExhibitIndexGridProps): React.JSX.Element {
  return (
    <ul className="exhibit-index-grid">
      {exhibits.map((exhibit) => (
        <li key={exhibit.id}>
          <button
            type="button"
            className={selectedExhibitId === exhibit.id ? "selected" : ""}
            onClick={() => onSelect(exhibit.id)}
            onMouseEnter={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              const containerRect = event.currentTarget
                .closest(".exhibit-index")
                ?.getBoundingClientRect();

              if (containerRect) {
                onHover(exhibit.id, rect.left + rect.width / 2 - containerRect.left);
              }
            }}
            onMouseLeave={() => onHover(null)}
            onFocus={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              const containerRect = event.currentTarget
                .closest(".exhibit-index")
                ?.getBoundingClientRect();

              if (containerRect) {
                onHover(exhibit.id, rect.left + rect.width / 2 - containerRect.left);
              }
            }}
            onBlur={() => onHover(null)}
            aria-label={exhibit.title}
          >
            <img src={exhibit.iconPath} alt="" />
          </button>
        </li>
      ))}
    </ul>
  );
}
