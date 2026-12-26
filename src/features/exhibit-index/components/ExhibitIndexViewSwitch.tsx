type ExhibitIndexView = "list" | "icon";

type ExhibitIndexViewSwitchProps = {
  view: ExhibitIndexView;
  onChange: (view: ExhibitIndexView) => void;
};

export function ExhibitIndexViewSwitch({
  view,
  onChange,
}: ExhibitIndexViewSwitchProps): React.JSX.Element {
  return (
    <div className="exhibit-index-view-switch">
      <button
        type="button"
        className={`exhibit-index-button ${view === "list" ? "active" : ""}`}
        onClick={() => onChange("list")}
        aria-pressed={view === "list"}
      >
        LIST
      </button>

      <button
        type="button"
        className={`exhibit-index-button ${view === "icon" ? "active" : ""}`}
        onClick={() => onChange("icon")}
        aria-pressed={view === "icon"}
      >
        ICON
      </button>
    </div>
  );
}