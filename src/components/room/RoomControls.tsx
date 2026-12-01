interface RoomControlsProps {
  opened: boolean;
  zoomed: boolean;
  onBack: () => void;
  onOpen: () => void;
}

export function RoomControls({ opened, zoomed, onBack, onOpen }: RoomControlsProps) {
  return (
    <>
      <button
        type="button"
        onClick={onBack}
        disabled={!zoomed}
        className={`room-back-btn${zoomed ? " is-visible" : ""}`}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M3 6l5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Back
      </button>

      {!opened && (
        <button
          type="button"
          className="visually-hidden-focusable room-open-btn"
          onClick={onOpen}
        >
          Open the gift
        </button>
      )}
    </>
  );
}