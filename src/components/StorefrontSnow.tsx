import { useEffect, useRef, useState } from "react";
import { Snowflake } from "lucide-react";

const CURSOR_RADIUS = 130;
const EDGE = 18;
const snowPreferenceKey = "tinkerfly-snow";
const random = (min: number, max: number) => min + Math.random() * (max - min);

function createFlake(width: number, y: number) {
  const depth = Math.random();
  return {
    x: random(0, width),
    y,
    size: 1.3 + depth ** 2 * 7,
    speed: 22 + depth * 46,
    drift: random(9, 29),
    phase: random(0, Math.PI * 2),
    angle: random(0, Math.PI * 2),
    spin: random(-1.4, 1.4),
    gustX: 0,
    gustY: 0,
  };
}

type Flake = ReturnType<typeof createFlake>;

function drawFlake(ctx: CanvasRenderingContext2D, flake: Flake) {
  const { x, y, size, phase, angle } = flake;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = 0.68 + Math.sin(phase * 1.8) * 0.18;
  ctx.beginPath();

  if (size < 3.2) {
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(62, 83, 95, 0.45)";
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.fill();
  } else {
    ctx.rotate(angle);
    ctx.scale(1, 0.77 + Math.cos(angle * 1.6) * 0.23);
    for (let arm = 0; arm < 6; arm++) {
      ctx.rotate(Math.PI / 3);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -size);
      ctx.moveTo(-size * 0.25, -size * 0.73);
      ctx.lineTo(0, -size * 0.47);
      ctx.lineTo(size * 0.25, -size * 0.73);
    }
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(61, 82, 98, 0.38)";
    ctx.lineWidth = 2.3;
    ctx.stroke();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.15;
    ctx.stroke();
  }

  ctx.restore();
}

export default function StorefrontSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showSnow, setShowSnow] = useState(true);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(snowPreferenceKey) === "off") setShowSnow(false);
    } catch {
      // The toggle still works when storage is unavailable.
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !showSnow) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let cursor: { x: number; y: number } | null = null;
    let frame = 0;
    let lastTime = 0;

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      ctx.setTransform(density, 0, 0, density, 0, 0);
      const count = Math.max(24, Math.min(78, Math.round(width * height / 22000)));
      flakes = Array.from({ length: count }, () => createFlake(width, random(0, height)));
    };

    const moveCursor = (event: PointerEvent) => {
      cursor = event.pointerType === "touch" ? null : { x: event.clientX, y: event.clientY };
    };
    const clearCursor = () => { cursor = null; };
    const leaveWindow = (event: PointerEvent) => {
      if (!event.relatedTarget) clearCursor();
    };

    const animate = (time: number) => {
      const elapsed = lastTime ? Math.min((time - lastTime) / 1000, 0.04) : 0;
      lastTime = time;
      ctx.clearRect(0, 0, width, height);
      const breeze = Math.sin(time / 2400) * 13;
      const friction = Math.exp(-3 * elapsed);

      for (const flake of flakes) {
        flake.phase += elapsed * 1.55;
        flake.gustX *= friction;
        flake.gustY *= friction;

        if (cursor) {
          const dx = flake.x - cursor.x;
          const dy = flake.y - cursor.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 0 && distance < CURSOR_RADIUS) {
            const force = (1 - distance / CURSOR_RADIUS) * 430 * elapsed / distance;
            flake.gustX += (dx - dy * 0.65) * force;
            flake.gustY += (dy + dx * 0.65) * force;
          }
        }

        flake.x += (breeze + Math.sin(flake.phase) * flake.drift + flake.gustX) * elapsed;
        flake.y += (flake.speed + flake.gustY) * elapsed;
        flake.angle += (flake.spin + flake.gustX * 0.022) * elapsed;

        if (flake.x < -EDGE) flake.x = width + EDGE;
        if (flake.x > width + EDGE) flake.x = -EDGE;
        if (flake.y > height + EDGE || flake.y < -EDGE * 3) {
          Object.assign(flake, createFlake(width, -EDGE));
        }

        drawFlake(ctx, flake);
      }

      frame = window.requestAnimationFrame(animate);
    };

    const syncMotion = () => {
      window.cancelAnimationFrame(frame);
      lastTime = 0;
      if (reducedMotion.matches || document.hidden) {
        ctx.clearRect(0, 0, width, height);
        clearCursor();
        return;
      }
      resize();
      frame = window.requestAnimationFrame(animate);
    };

    window.addEventListener("resize", syncMotion);
    window.addEventListener("pointermove", moveCursor, { passive: true });
    window.addEventListener("pointerout", leaveWindow);
    window.addEventListener("blur", clearCursor);
    document.addEventListener("visibilitychange", syncMotion);
    reducedMotion.addEventListener("change", syncMotion);
    syncMotion();

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", syncMotion);
      window.removeEventListener("pointermove", moveCursor);
      window.removeEventListener("pointerout", leaveWindow);
      window.removeEventListener("blur", clearCursor);
      document.removeEventListener("visibilitychange", syncMotion);
      reducedMotion.removeEventListener("change", syncMotion);
    };
  }, [showSnow]);

  return (
    <>
      {showSnow && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 h-full w-full motion-reduce:hidden"
        />
      )}
      <button
        type="button"
        className="storefront-snow-toggle fixed z-40 inline-flex min-h-7 items-center gap-1 rounded-full px-2 text-[11px] font-medium text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:hidden"
        onClick={() => {
          const next = !showSnow;
          setShowSnow(next);
          try {
            sessionStorage.setItem(snowPreferenceKey, next ? "on" : "off");
          } catch {
            // The current page still reflects the user's choice.
          }
        }}
      >
        <Snowflake size={11} aria-hidden="true" />
        {showSnow ? "Hide snow" : "Show snow"}
      </button>
    </>
  );
}
