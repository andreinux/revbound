import { useCallback, useState } from "react";
import GameCanvas from "./game/GameCanvas";
import { BIKES, DEFAULT_BIKE } from "./game/bikeData";
import { loadGameSettings, saveGameSettings } from "./game/gameSettings";
import "./App.css";

function BikeSilhouette({ bike }) {
  return (
    <div className="bike-preview" style={{ "--bike-color": bike.color, "--bike-accent": bike.accent }} aria-hidden="true">
      <div className="preview-wheel preview-wheel-front" />
      <div className="preview-wheel preview-wheel-back" />
      <div className="preview-body" />
      <div className="preview-seat" />
      <div className="preview-handle" />
      <div className="preview-light" />
    </div>
  );
}

function StatBar({ label, value, max = 100 }) {
  const percentage = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="garage-stat">
      <div className="garage-stat-label"><span>{label}</span><strong>{value}</strong></div>
      <div className="garage-stat-track"><div style={{ width: `${percentage}%` }} /></div>
    </div>
  );
}

function Garage({ selectedBike, onSelect, onRide }) {
  return (
    <main className="garage-screen">
      <header className="garage-header">
        <div>
          <div className="garage-eyebrow">NAGA CITY · OPEN ROAD</div>
          <h1>REVBOUND<span>.</span></h1>
          <p>Choose your ride. Own the streets.</p>
        </div>
        <div className="garage-build">GARAGE / 01</div>
      </header>

      <section className="garage-layout">
        <div className="bike-list-panel">
          <div className="section-kicker">YOUR GARAGE <span>{String(BIKES.length).padStart(2, "0")} BIKES</span></div>
          <div className="bike-list">
            {BIKES.map((bike, index) => (
              <button
                type="button"
                key={bike.id}
                className={`bike-option ${selectedBike.id === bike.id ? "selected" : ""}`}
                onClick={() => onSelect(bike)}
              >
                <span className="bike-option-number">0{index + 1}</span>
                <span className="bike-option-copy"><strong>{bike.name}</strong><small>{bike.category}</small></span>
                <span className="bike-option-arrow">↗</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bike-detail-panel">
          <div className="bike-detail-topline"><span>SELECTED MACHINE</span><span>REVBOUND MOTOR WORKS</span></div>
          <BikeSilhouette bike={selectedBike} />
          <div className="bike-detail-copy">
            <div className="bike-category">{selectedBike.category}</div>
            <h2>{selectedBike.name}</h2>
            <p>{selectedBike.description}</p>
            <div className="bike-stats-grid">
              <StatBar label="ACCELERATION" value={selectedBike.acceleration} max={26} />
              <StatBar label="TOP SPEED" value={selectedBike.maxSpeed} max={125} />
              <StatBar label="BRAKING" value={selectedBike.braking} max={40} />
              <StatBar label="STABILITY" value={selectedBike.stability} />
            </div>
            <div className="bike-detail-footer">
              <div><span>HANDLING</span><strong>{selectedBike.handling}</strong></div>
              <button type="button" className="ride-button" onClick={onRide}>START RIDING <span>→</span></button>
            </div>
          </div>
        </div>
      </section>
      <footer className="garage-footer"><span>FICTIONAL VEHICLES · ORIGINAL REVBOUND DESIGNS</span><span>WASD / ARROWS TO RIDE · C CAMERA · ESC PAUSE</span></footer>
    </main>
  );
}

function App() {
  const [selectedBike, setSelectedBike] = useState(DEFAULT_BIKE);
  const [screen, setScreen] = useState("garage");
  const [settings, setSettings] = useState(() => loadGameSettings());

  const handleSettingsChange = useCallback((nextSettings) => {
    setSettings(nextSettings);
    saveGameSettings(nextSettings);
  }, []);

  if (screen === "garage") {
    return (
      <Garage
        selectedBike={selectedBike}
        onSelect={setSelectedBike}
        onRide={() => setScreen("game")}
      />
    );
  }

  return (
    <main className="app">
      <GameCanvas
        bikeConfig={selectedBike}
        settings={settings}
        onSettingsChange={handleSettingsChange}
        onReturnToGarage={() => setScreen("garage")}
      />
    </main>
  );
}

export default App;
