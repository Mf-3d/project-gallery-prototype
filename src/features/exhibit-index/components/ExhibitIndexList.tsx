import type { Exhibit } from "../../../shared/domain/exhibits/Exhibit";

type ExhibitIndexListProps = {
  exhibits: Exhibit[];
  selectedExhibitId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null, position?: number) => void;
};

export function ExhibitIndexList({
  exhibits,
  selectedExhibitId,
  onSelect,
  onHover,
}: ExhibitIndexListProps): React.JSX.Element {
  return (
    <ul className="exhibit-index-list">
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
          >
            <img src={exhibit.iconPath} alt="" />
            <span className="exhibit-title">{exhibit.title}</span>
            <span className="exhibit-category">
              {exhibit.type ?? "Other"}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
