import {
  CAMERA_SENSITIVITY_MAX,
  CAMERA_SENSITIVITY_MIN,
  CAMERA_SENSITIVITY_STEP,
  GRAPHICS_PRESETS,
  GRAPHICS_QUALITY_OPTIONS,
} from "./gameSettings";
import "./PauseMenu.css";

const CONTROLS_LIST = [
  { keys: "W / ↑", action: "Accelerate" },
  { keys: "S / ↓ / SPACE", action: "Brake" },
  { keys: "A / ←", action: "Steer Left" },
  { keys: "D / →", action: "Steer Right" },
  { keys: "C", action: "Switch Camera" },
  { keys: "ESC", action: "Pause / Resume" },
];

export default function PauseMenu({
  isOpen,
  view,
  bikeConfig,
  settings,
  onResume,
  onRestart,
  onOpenSettings,
  onBackToPause,
  onReturnToGarage,
  onSettingsChange,
}) {
  if (!isOpen) return null;

  const activePreset =
    GRAPHICS_PRESETS[settings.graphicsQuality] ?? GRAPHICS_PRESETS.medium;

  const handleKeyDown = (event) => {
    // Keep Space/Enter from triggering game controls behind the menu.
    if (event.code === "Space" && event.target.tagName !== "BUTTON") {
      event.preventDefault();
    }
  };

  return (
    <div
      className="pause-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={view === "settings" ? "Game Settings" : "Game Paused"}
      onKeyDown={handleKeyDown}
    >
      <div className="pause-panel">
        <div className="pause-topline">
          <span>{view === "settings" ? "GAME SETTINGS" : "PAUSED"}</span>
          <span className="pause-bike-badge">{bikeConfig.name}</span>
        </div>

        {view === "main" ? (
          <div className="pause-content">
            <div className="pause-heading">
              <h2>
                RIDE PAUSED<span>.</span>
              </h2>
              <p>
                {bikeConfig.category} · {bikeConfig.handling} HANDLING
              </p>
            </div>

            <div className="pause-actions">
              <button
                type="button"
                className="pause-button pause-button-primary"
                onClick={onResume}
              >
                <span>RESUME</span>
                <span className="pause-button-arrow">→</span>
              </button>

              <button
                type="button"
                className="pause-button"
                onClick={onRestart}
              >
                <span>RESTART RIDE</span>
                <span className="pause-button-arrow">↺</span>
              </button>

              <button
                type="button"
                className="pause-button"
                onClick={onOpenSettings}
              >
                <span>SETTINGS</span>
                <span className="pause-button-arrow">⚙</span>
              </button>

              <button
                type="button"
                className="pause-button pause-button-subtle"
                onClick={onReturnToGarage}
              >
                <span>RETURN TO GARAGE</span>
                <span className="pause-button-arrow">↗</span>
              </button>
            </div>

            <div className="pause-footer">
              <span>WORLD & TRAFFIC FROZEN</span>
              <span>ESC TO RESUME</span>
            </div>
          </div>
        ) : (
          <div className="pause-content">
            <div className="settings-section">
              <div className="settings-label-row">
                <label htmlFor="graphics-quality-group">
                  GRAPHICS QUALITY
                </label>
                <strong>{activePreset.label}</strong>
              </div>

              <div
                id="graphics-quality-group"
                className="settings-segmented"
                role="group"
                aria-label="Graphics quality"
              >
                {GRAPHICS_QUALITY_OPTIONS.map((preset) => {
                  const isActive = settings.graphicsQuality === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={`settings-segment-button ${
                        isActive ? "active" : ""
                      }`}
                      aria-pressed={isActive}
                      onClick={() =>
                        onSettingsChange({
                          ...settings,
                          graphicsQuality: preset.id,
                        })
                      }
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <p className="settings-hint">{activePreset.summary}</p>
            </div>

            <div className="settings-section">
              <div className="settings-label-row">
                <label htmlFor="camera-sensitivity-slider">
                  CAMERA SENSITIVITY
                </label>
                <strong>{settings.cameraSensitivity.toFixed(1)}×</strong>
              </div>

              <input
                id="camera-sensitivity-slider"
                className="settings-slider"
                type="range"
                min={CAMERA_SENSITIVITY_MIN}
                max={CAMERA_SENSITIVITY_MAX}
                step={CAMERA_SENSITIVITY_STEP}
                value={settings.cameraSensitivity}
                onChange={(event) =>
                  onSettingsChange({
                    ...settings,
                    cameraSensitivity: Number(event.target.value),
                  })
                }
              />

              <div className="settings-scale-labels">
                <span>CINEMATIC ({CAMERA_SENSITIVITY_MIN.toFixed(1)}×)</span>
                <span>BALANCED (1.0×)</span>
                <span>SNAPPY ({CAMERA_SENSITIVITY_MAX.toFixed(1)}×)</span>
              </div>

              <p className="settings-hint">
                Adjusts camera follow and turn-look speed without altering
                motorcycle physics.
              </p>
            </div>

            <div className="settings-section">
              <div className="settings-label-row">
                <span>CONTROLS</span>
                <strong>KEYBOARD / TOUCH</strong>
              </div>

              <div className="settings-controls-grid">
                {CONTROLS_LIST.map((control) => (
                  <div key={control.keys} className="settings-control-item">
                    <span className="settings-keycap">{control.keys}</span>
                    <span className="settings-action">{control.action}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pause-settings-footer">
              <button
                type="button"
                className="pause-button"
                onClick={onBackToPause}
              >
                <span>← BACK</span>
                <span className="pause-button-hint">ESC</span>
              </button>

              <button
                type="button"
                className="pause-button pause-button-primary"
                onClick={onResume}
              >
                <span>RESUME</span>
                <span className="pause-button-arrow">→</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
