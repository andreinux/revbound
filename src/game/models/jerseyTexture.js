import * as THREE from "three";

function drawMeshPattern(ctx, width, height) {
  ctx.fillStyle = "rgba(28, 39, 56, 0.045)";
  for (let y = 0; y < height; y += 12) {
    const offset = (y / 12) % 2 === 0 ? 0 : 6;
    for (let x = offset; x < width; x += 12) {
      ctx.beginPath();
      ctx.arc(x, y, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTrimBands(ctx, width, height) {
  // Bottom hem double stripe
  ctx.fillStyle = "#1c2738";
  ctx.fillRect(0, height - 34, width, 16);
  ctx.fillStyle = "#e39738";
  ctx.fillRect(0, height - 18, width, 8);
  ctx.fillStyle = "#1c2738";
  ctx.fillRect(0, height - 10, width, 10);

  // Subtle side athletic paneling
  ctx.fillStyle = "#1c2738";
  ctx.fillRect(0, 0, 26, height);
  ctx.fillRect(width - 26, 0, 26, height);
  ctx.fillStyle = "#cf3e32";
  ctx.fillRect(26, 0, 8, height);
  ctx.fillRect(width - 34, 0, 8, height);
}

/**
 * Generates an original fictional Filipino streetwear mesh jersey texture
 * (no real sports teams, logos, or commercial brand marks).
 */
export function createJerseyTexture(side = "back") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  // Warm cream mesh fabric base
  ctx.fillStyle = "#ede7da";
  ctx.fillRect(0, 0, 512, 512);

  drawMeshPattern(ctx, 512, 512);
  drawTrimBands(ctx, 512, 512);

  // Soft vertical fold shading for relaxed streetwear drape
  const foldGrad = ctx.createLinearGradient(0, 0, 512, 0);
  foldGrad.addColorStop(0.0, "rgba(0,0,0,0.08)");
  foldGrad.addColorStop(0.22, "rgba(255,255,255,0.06)");
  foldGrad.addColorStop(0.45, "rgba(0,0,0,0.04)");
  foldGrad.addColorStop(0.68, "rgba(255,255,255,0.05)");
  foldGrad.addColorStop(1.0, "rgba(0,0,0,0.08)");
  ctx.fillStyle = foldGrad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (side === "back") {
    // Upper arched fictional city wordmark
    ctx.fillStyle = "#1c2738";
    ctx.font = "900 58px Arial, Helvetica, sans-serif";
    ctx.fillText("NAGA", 256, 128);

    // Subtle crimson accent underline
    ctx.fillStyle = "#cf3e32";
    ctx.fillRect(156, 162, 200, 7);

    // Large fictional streetwear number
    ctx.font = "900 210px Arial, Helvetica, sans-serif";
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#e39738";
    ctx.strokeText("05", 256, 294);
    ctx.fillStyle = "#1c2738";
    ctx.fillText("05", 256, 294);

    // Fictional street tagline
    ctx.fillStyle = "#cf3e32";
    ctx.font = "800 26px Arial, Helvetica, sans-serif";
    ctx.fillText("RVB · STREETS", 256, 424);
  } else {
    // Front V-neck collar trim
    ctx.strokeStyle = "#1c2738";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(156, 0);
    ctx.lineTo(256, 118);
    ctx.lineTo(356, 0);
    ctx.stroke();

    ctx.strokeStyle = "#e39738";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(168, 0);
    ctx.lineTo(256, 102);
    ctx.lineTo(344, 0);
    ctx.stroke();

    // Small chest crest mark
    ctx.fillStyle = "#1c2738";
    ctx.font = "900 54px Arial, Helvetica, sans-serif";
    ctx.fillText("REVBOUND", 256, 212);

    ctx.fillStyle = "#e39738";
    ctx.fillRect(142, 246, 228, 6);

    ctx.fillStyle = "#cf3e32";
    ctx.font = "900 92px Arial, Helvetica, sans-serif";
    ctx.fillText("05", 256, 336);

    ctx.fillStyle = "#1c2738";
    ctx.font = "700 22px Arial, Helvetica, sans-serif";
    ctx.fillText("NAGA CITY", 256, 412);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
