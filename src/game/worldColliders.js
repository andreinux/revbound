
const boxes = [
  // Town buildings
  [-85, -220, 20, 14],
  [80, -220, 24, 14],
  [-85, -105, 18, 14],
  [85, -105, 20, 14],
  [-85, 45, 22, 14],
  [85, 45, 20, 14],
  [-85, 200, 24, 14],
  [85, 200, 22, 14],
  [-205, -100, 22, 14],
  [205, -100, 24, 14],
  [-205, 100, 20, 14],
  [205, 100, 22, 14],

  // Church main structure and tower
  [-48, -65, 27, 38],
  [-48, -84, 9, 9],

  // Public market
  [52, 75, 42, 34],
];

const circles = [
  // Roadside trees beside the main avenue
  [-18, -240, 0.8],
  [18, -240, 0.8],
  [-18, -190, 0.8],
  [18, -190, 0.8],
  [-18, 70, 0.8],
  [18, 70, 0.8],
  [-18, 115, 0.8],
  [18, 115, 0.8],
  [-18, 220, 0.8],
  [18, 220, 0.8],

  // Trees along the side streets
  [-175, -180, 0.8],
  [175, -180, 0.8],
  [-175, 0, 0.8],
  [175, 0, 0.8],
  [-175, 180, 0.8],
  [175, 180, 0.8],

  // Highway trees
  [-25, 420, 0.8],
  [25, 420, 0.8],
  [-25, 550, 0.8],
  [25, 550, 0.8],
  [-25, 680, 0.8],
  [25, 680, 0.8],
];

export const WORLD_COLLIDERS = [
  ...boxes.map(([x, z, width, depth]) => ({
    type: "box",
    x,
    z,
    halfX: width / 2,
    halfZ: depth / 2,
  })),

  ...circles.map(([x, z, radius]) => ({
    type: "circle",
    x,
    z,
    radius,
  })),
];

export const BIKE_COLLISION_RADIUS = 0.85;

export function isWorldPositionBlocked(x, z) {
  for (const obstacle of WORLD_COLLIDERS) {
    if (obstacle.type === "box") {
      const closestX = Math.max(
        obstacle.x - obstacle.halfX,
        Math.min(x, obstacle.x + obstacle.halfX)
      );

      const closestZ = Math.max(
        obstacle.z - obstacle.halfZ,
        Math.min(z, obstacle.z + obstacle.halfZ)
      );

      const dx = x - closestX;
      const dz = z - closestZ;

      if (
        dx * dx + dz * dz <
        BIKE_COLLISION_RADIUS * BIKE_COLLISION_RADIUS
      ) {
        return true;
      }
    }

    if (obstacle.type === "circle") {
      const dx = x - obstacle.x;
      const dz = z - obstacle.z;

      const minimumDistance =
        BIKE_COLLISION_RADIUS + obstacle.radius;

      if (dx * dx + dz * dz < minimumDistance * minimumDistance) {
        return true;
      }
    }
  }

  return false;
}
