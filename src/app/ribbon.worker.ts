// Draws the hero ribbon off the main thread so the animation never blocks input.
import { drawRibbon } from "./ribbon-draw";

// Minimal worker scope typing (the project compiles with the DOM lib, not webworker)
const scope = self as unknown as {
  postMessage(message: unknown): void;
  onmessage: ((event: MessageEvent) => void) | null;
};

let ctx: OffscreenCanvasRenderingContext2D | null = null;
let phase = 0;
let last = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

// Same cadence as the original loop: a frame every 40 ms, phase capped per step
function tick() {
  const now = performance.now();
  phase += Math.min(80, now - last) * 0.00052;
  last = now;
  if (ctx) drawRibbon(ctx, phase);
  timer = setTimeout(tick, 40);
}

scope.onmessage = (event: MessageEvent) => {
  const message = event.data;
  if (message.type === "init") {
    ctx = (message.canvas as OffscreenCanvas).getContext("2d");
  } else if (message.type === "size" && ctx) {
    ctx.canvas.width = message.width;
    ctx.canvas.height = message.height;
    drawRibbon(ctx, phase);
  } else if (message.type === "run") {
    clearTimeout(timer);
    timer = undefined;
    if (message.on) {
      last = performance.now();
      timer = setTimeout(tick, 40);
    }
  }
};

// Tells the page the worker loaded, so it is safe to hand over the canvas
scope.postMessage({ type: "ready" });
