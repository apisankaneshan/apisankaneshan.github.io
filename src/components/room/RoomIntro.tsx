interface RoomIntroProps {
  opened: boolean;
}

export function RoomIntro({ opened }: RoomIntroProps) {
  return (
    <div className={`room-intro${opened ? " is-hidden" : ""}`}>
      <h1 className="room-intro-title">Welcome to Apisan’s website.</h1>
      <p className="room-intro-subtitle">He left you a gift. Check it out.</p>
    </div>
  );
}