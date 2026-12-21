"use client";
import { useEffect, useRef, useState } from "react";
import { drawRibbon } from "./ribbon-draw";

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

// Controls the ribbon whether it is drawn by the worker or on the main thread
type Driver = {
  size(width: number, height: number): void;
  run(on: boolean): void;
};

// A canvas can only be handed to a worker once, so keep one driver per canvas
const drivers = new WeakMap<HTMLCanvasElement, Driver>();
const idle: Driver = { size() {}, run() {} };

// Original main-thread loop, used when workers or OffscreenCanvas are unavailable
function mainThreadDriver(canvas: HTMLCanvasElement): Driver {
  let context: CanvasRenderingContext2D | null = null;
  try {
    context = canvas.getContext("2d");
  } catch {
    context = null;
  }
  if (!context) return idle;
  const ctx = context;
  let phase = 0;
  let last = 0;
  let frameId = 0;
  let on = false;
  const frame = (now: number) => {
    if (now - last >= 40) {
      phase += Math.min(80, now - last) * 0.00052;
      last = now;
      drawRibbon(ctx, phase);
    }
    frameId = requestAnimationFrame(frame);
  };
  return {
    size(width, height) {
      canvas.width = width;
      canvas.height = height;
      drawRibbon(ctx, phase);
    },
    run(next) {
      if (next === on) return;
      on = next;
      cancelAnimationFrame(frameId);
      if (on) {
        last = performance.now();
        frameId = requestAnimationFrame(frame);
      }
    },
  };
}

// Starts the worker and hands it the canvas only after it reports ready.
// Calls done(null) if anything fails before the handover, so the caller can fall back.
// Returns a cancel function for unmounts that happen before the worker is ready.
function startWorkerDriver(
  canvas: HTMLCanvasElement,
  done: (driver: Driver | null) => void,
): () => void {
  if (
    typeof Worker === "undefined" ||
    typeof canvas.transferControlToOffscreen !== "function"
  ) {
    done(null);
    return () => {};
  }
  let worker: Worker;
  try {
    worker = new Worker(new URL("./ribbon.worker.ts", import.meta.url), {
      type: "module",
    });
  } catch {
    done(null);
    return () => {};
  }
  let settled = false;
  const finish = (driver: Driver | null) => {
    if (settled) return;
    settled = true;
    clearTimeout(timeout);
    if (!driver) worker.terminate();
    done(driver);
  };
  const timeout = setTimeout(() => finish(null), 4000);
  worker.onerror = () => finish(null);
  worker.onmessage = (event: MessageEvent) => {
    if (settled || event.data?.type !== "ready") return;
    try {
      const offscreen = canvas.transferControlToOffscreen();
      worker.postMessage({ type: "init", canvas: offscreen }, [offscreen]);
    } catch {
      finish(null);
      return;
    }
    finish({
      size: (width, height) =>
        worker.postMessage({ type: "size", width, height }),
      run: (on) => worker.postMessage({ type: "run", on }),
    });
  };
  return () => {
    if (settled) return;
    settled = true;
    clearTimeout(timeout);
    worker.terminate();
  };
}

export function Ribbon() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const state = useRef({
    driver: null as Driver | null,
    visible: false,
    paused: false,
  });
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const s = state.current;
    // Animate only when on screen, not paused, and the tab is visible
    const sync = () =>
      s.driver?.run(s.visible && !s.paused && !document.hidden);
    const resize = () => {
      const ratio = Math.min(2, devicePixelRatio);
      s.driver?.size(
        Math.round(canvas.clientWidth * ratio),
        Math.round(canvas.clientHeight * ratio),
      );
    };
    const attach = (driver: Driver) => {
      drivers.set(canvas, driver);
      s.driver = driver;
      resize();
      sync();
    };
    let cancel = () => {};
    const existing = drivers.get(canvas);
    if (existing) attach(existing);
    else
      cancel = startWorkerDriver(canvas, (driver) =>
        attach(driver ?? mainThreadDriver(canvas)),
      );
    const sizes = new ResizeObserver(resize);
    const visibility = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting;
      sync();
    });
    sizes.observe(canvas);
    visibility.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancel();
      sizes.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", sync);
      s.driver?.run(false);
    };
  }, []);
  useEffect(() => {
    const s = state.current;
    s.paused = paused;
    s.driver?.run(s.visible && !s.paused && !document.hidden);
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
