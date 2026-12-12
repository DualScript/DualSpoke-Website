"use client";
import { useEffect, useRef, useState } from "react";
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

function drawRibbon(ctx: CanvasRenderingContext2D, phase: number) {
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

function drawThreads(brush: CanvasRenderingContext2D) {
  const threads = brush.canvas;
  const scale = Math.min(devicePixelRatio, 2);
  const width = threads.clientWidth;
  const height = threads.clientHeight;
  threads.width = width * scale;
  threads.height = height * scale;
  brush.scale(scale, scale);
  const fade = brush.createLinearGradient(0, 0, width, 0);
  fade.addColorStop(0, "transparent");
  fade.addColorStop(0.33, "#1b83ff88");
  fade.addColorStop(0.59, "#00e4ecbb");
  fade.addColorStop(0.92, "#1685d977");
  fade.addColorStop(1, "transparent");
  brush.strokeStyle = fade;
  brush.lineWidth = 0.85;
  for (let i = 0; i < 50; i++) {
    const t = i / 49;
    brush.beginPath();
    brush.moveTo(0, height * (0.18 + 0.55 * t));
    brush.bezierCurveTo(
      width * 0.39,
      height * (1.5 - 0.68 * t),
      width * 0.46,
      height * (-0.55 + 0.78 * t),
      width * 0.76,
      height * (0.34 + 0.46 * t),
    );
    brush.quadraticCurveTo(
      width * 0.89,
      height * (0.59 + 0.43 * t),
      width,
      height * (0.32 + 0.46 * t),
    );
    brush.stroke();
  }
}

export function Threads() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const brush = canvas?.getContext("2d");
    if (!canvas || !brush) return;
    const observer = new ResizeObserver(() => drawThreads(brush));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  return <canvas ref={ref} id="threads" aria-hidden="true" />;
}

export function Ribbon() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const phase = useRef(0);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let frameId = 0;
    let last = 0;
    const frame = (now: number) => {
      if (now - last >= 40) {
        phase.current += Math.min(80, now - last) * 0.00052;
        last = now;
        drawRibbon(ctx, phase.current);
      }
      frameId = requestAnimationFrame(frame);
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(2, devicePixelRatio);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      drawRibbon(ctx, phase.current);
    });
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frameId);
      if (entry.isIntersecting && !paused)
        frameId = requestAnimationFrame(frame);
    });
    resize.observe(canvas);
    visibility.observe(canvas);
    return () => {
      visibility.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, [paused]);
  const label = paused ? "Play animation" : "Pause animation";
  return (
    <div className="art">
      <canvas ref={ref} aria-hidden="true" />
      <button
        id="motion"
        className={paused ? "paused" : ""}
        aria-label={label}
        title={label}
        onClick={() => setPaused(!paused)}
      >
        <i />
      </button>
    </div>
  );
}
