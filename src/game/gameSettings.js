const STORAGE_KEY = "revbound_game_settings_v1";

export const CAMERA_SENSITIVITY_MIN = 0.5;
export const CAMERA_SENSITIVITY_MAX = 2.0;
export const CAMERA_SENSITIVITY_STEP = 0.1;

export const GRAPHICS_PRESETS = {
  low: {
    id: "low",
    label: "LOW",
    summary: "Shadows off · 1.0x resolution · Shorter view distance",
    dpr: [0.75, 1],
    pixelRatioCap: 1,
    shadows: false,
    shadowMapSize: 512,
    ambientIntensity: 1.45,
    directionalIntensity: 1.6,
    fogNear: 90,
    fogFar: 290,
    cameraFar: 360,
  },
  medium: {
    id: "medium",
    label: "MEDIUM",
    summary: "1024px shadows · 1.25x resolution · Balanced distance",
    dpr: [1, 1.25],
    pixelRatioCap: 1.25,
    shadows: true,
    shadowMapSize: 1024,
    ambientIntensity: 1.2,
    directionalIntensity: 2.0,
    fogNear: 220,
    fogFar: 620,
    cameraFar: 760,
  },
  high: {
    id: "high",
    label: "HIGH",
    summary: "2048px shadows · Up to 1.75x resolution · Full distance",
    dpr: [1, 1.75],
    pixelRatioCap: 1.75,
    shadows: true,
    shadowMapSize: 2048,
    ambientIntensity: 1.15,
    directionalIntensity: 2.25,
    fogNear: 420,
    fogFar: 1100,
    cameraFar: 1400,
  },
};

export const GRAPHICS_QUALITY_OPTIONS = [
  GRAPHICS_PRESETS.low,
  GRAPHICS_PRESETS.medium,
  GRAPHICS_PRESETS.high,
];

export const DEFAULT_GAME_SETTINGS = {
  graphicsQuality: "medium",
  cameraSensitivity: 1.0,
};

function sanitizeSettings(raw) {
  const graphicsQuality =
    raw && raw.graphicsQuality in GRAPHICS_PRESETS
      ? raw.graphicsQuality
      : DEFAULT_GAME_SETTINGS.graphicsQuality;

  const numericSensitivity = Number(raw?.cameraSensitivity);
  const cameraSensitivity = Number.isFinite(numericSensitivity)
    ? Math.max(
        CAMERA_SENSITIVITY_MIN,
        Math.min(
          CAMERA_SENSITIVITY_MAX,
          Math.round(numericSensitivity * 10) / 10
        )
      )
    : DEFAULT_GAME_SETTINGS.cameraSensitivity;

  return {
    graphicsQuality,
    cameraSensitivity,
  };
}

export function loadGameSettings() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return DEFAULT_GAME_SETTINGS;
    return sanitizeSettings(JSON.parse(stored));
  } catch {
    return DEFAULT_GAME_SETTINGS;
  }
}

export function saveGameSettings(settings) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(sanitizeSettings(settings))
    );
  } catch {
    // Ignore storage failures (private browsing or quota limits).
  }
}
