
import "./MobileControls.css";

const BUTTONS = [
  {
    code: "KeyA",
    label: "◀",
    className: "mobile-steer mobile-left",
    aria: "Steer left",
  },
  {
    code: "KeyD",
    label: "▶",
    className: "mobile-steer mobile-right",
    aria: "Steer right",
  },
  {
    code: "KeyS",
    label: "BRAKE",
    className: "mobile-action mobile-brake",
    aria: "Brake",
  },
  {
    code: "KeyW",
    label: "GAS",
    className: "mobile-action mobile-gas",
    aria: "Accelerate",
  },
];

function setKey(keysRef, code, pressed) {
  if (!keysRef.current) keysRef.current = {};
  keysRef.current[code] = pressed;
}

function ControlButton({ keysRef, code, label, className, aria }) {
  const release = (event) => {
    setKey(keysRef, code, false);

    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <button
      type="button"
      className={`mobile-control-button ${className}`}
      aria-label={aria}
      onContextMenu={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        setKey(keysRef, code, true);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={() => setKey(keysRef, code, false)}
    >
      {label}
    </button>
  );
}

export default function MobileControls({ keysRef }) {
  return (
    <div className="mobile-controls" aria-label="Touch driving controls">
      <div className="mobile-steering-cluster">
        {BUTTONS.filter(
          (button) =>
            button.code === "KeyA" || button.code === "KeyD"
        ).map((button) => (
          <ControlButton
            key={button.code}
            keysRef={keysRef}
            {...button}
          />
        ))}
      </div>

      <div className="mobile-driving-cluster">
        {BUTTONS.filter(
          (button) =>
            button.code === "KeyS" || button.code === "KeyW"
        ).map((button) => (
          <ControlButton
            key={button.code}
            keysRef={keysRef}
            {...button}
          />
        ))}
      </div>

      <ControlButton
        keysRef={keysRef}
        code="KeyC"
        label="CAM"
        className="mobile-camera"
        aria="Switch camera"
      />
    </div>
  );
}
