// Shared by the main thread fallback and the ribbon worker.
const tau = Math.PI * 2;
const samples = Array.from({ length: 271 }, (_, i) => {
  const t = (tau * i) / 270;
  return {
    cos: Math.cos(t),
    sin: Math.sin(t),
    wave: Math.sin(2 * t + 0.5),
    turn: t * 1.5,
  };
});

export function drawRibbon(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  phase: number,
) {
  const canvas = ctx.canvas;
  const w = canvas.width;
  const h = canvas.height;
  const unit = Math.min(w / 2.9, h / 2.52);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.translate(w * 0.52, h * 0.5);
  ctx.scale(unit, unit);
  ctx.rotate(-0.56);
  ctx.globalCompositeOperation = "lighter";
  const gradient = ctx.createLinearGradient(-0.8, -0.95, 0.9, 0.85);
  gradient.addColorStop(0, "#1245ad");
  gradient.addColorStop(0.27, "#008cd9");
  gradient.addColorStop(0.49, "#00eef9");
  gradient.addColorStop(0.76, "#00c7cd");
  gradient.addColorStop(1, "#1948c0");
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 0.0033;
  for (let i = 0; i <= 100; i++) {
    const offset = (i - 50) / 50;
    ctx.globalAlpha = 0.25 + 0.48 * Math.pow(Math.abs(offset), 4);
    ctx.beginPath();
    for (const p of samples) {
      const twist = p.turn + 0.5 + 0.32 * Math.sin(phase);
      const radius = 0.92 + offset * 0.41 * Math.cos(twist) + 0.085 * p.wave;
      const depth = 0.33 * p.wave + offset * 0.49 * Math.sin(twist);
      const x = radius * p.cos;
      const y = radius * p.sin * 0.65 + depth * 0.76;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}
