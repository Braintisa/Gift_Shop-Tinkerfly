import { useEffect, useRef, useState } from "react";
import { Snowflake } from "lucide-react";

const CURSOR_RADIUS = 130;
const EDGE = 18;
const snowPreferenceKey = "tinkerfly-snow";
const random = (min: number, max: number) => min + Math.random() * (max - min);
const accents = ["star", "bauble", "tree", "santaHat"] as const;
type ParticleKind = "snow" | (typeof accents)[number];
const snowColors = {
  white: { frost: "#ffffff", edge: "rgba(65, 88, 107, 0.53)" },
  blue: { frost: "#dcecf8", edge: "rgba(76, 122, 158, 0.66)" },
  rose: { frost: "#f5dce2", edge: "rgba(156, 89, 111, 0.61)" },
};

function createFlake(width: number, y: number, kind: ParticleKind = "snow") {
  const depth = Math.random();
  const tint = Math.random();
  return {
    kind,
    color: tint < 0.09 ? snowColors.rose : tint < 0.28 ? snowColors.blue : snowColors.white,
    x: random(0, width),
    y,
    size: kind === "snow" ? 1.3 + depth ** 2 * 7 : random(5, 8),
    speed: kind === "snow" ? 22 + depth * 46 : random(21, 35),
    drift: random(9, 29),
    phase: random(0, Math.PI * 2),
    angle: random(0, Math.PI * 2),
    spin: random(-1.4, 1.4),
    gustX: 0,
    gustY: 0,
  };
}

type Flake = ReturnType<typeof createFlake>;

function drawAccent(ctx: CanvasRenderingContext2D, { kind, size, angle }: Flake) {
  ctx.rotate(Math.sin(angle) * 0.55);
  ctx.lineWidth = 0.8;
  ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(101, 69, 31, 0.22)";
  ctx.shadowBlur = 4;

  if (kind === "star") {
    for (let point = 0; point < 10; point++) {
      const direction = point * Math.PI / 5 - Math.PI / 2;
      const radius = point % 2 ? size * 0.42 : size;
      ctx.lineTo(Math.cos(direction) * radius, Math.sin(direction) * radius);
    }
    ctx.closePath();
    ctx.fillStyle = "#f3d58a";
    ctx.strokeStyle = "#af863c";
  } else if (kind === "bauble") {
    ctx.arc(0, size * 0.12, size * 0.67, 0, Math.PI * 2);
    ctx.fillStyle = "#b84758";
    ctx.strokeStyle = "#8c3241";
  } else if (kind === "santaHat") {
    ctx.moveTo(-size * 0.72, size * 0.32);
    ctx.quadraticCurveTo(-size * 0.48, -size * 0.85, size * 0.16, -size * 0.8);
    ctx.quadraticCurveTo(size * 0.58, -size * 0.78, size * 0.73, -size * 0.19);
    ctx.lineTo(size * 0.34, -size * 0.28);
    ctx.lineTo(size * 0.55, size * 0.32);
    ctx.closePath();
    ctx.fillStyle = "#ba4256";
    ctx.strokeStyle = "#8c3241";
  } else {
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.58, -size * 0.03);
    ctx.lineTo(size * 0.27, -size * 0.03);
    ctx.lineTo(size * 0.76, size * 0.74);
    ctx.lineTo(-size * 0.76, size * 0.74);
    ctx.lineTo(-size * 0.27, -size * 0.03);
    ctx.lineTo(-size * 0.58, -size * 0.03);
    ctx.closePath();
    ctx.fillStyle = "#6e9a7b";
    ctx.strokeStyle = "#416d51";
  }
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  if (kind === "bauble") {
    ctx.fillStyle = "#f3d58a";
    ctx.fillRect(-size * 0.23, -size * 0.81, size * 0.46, size * 0.34);
    ctx.beginPath();
    ctx.arc(-size * 0.23, -size * 0.09, size * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "tree") {
    ctx.fillStyle = "#f8dc93";
    ctx.beginPath();
    ctx.arc(0, -size, size * 0.16, 0, Math.PI * 2);
    ctx.moveTo(-size * 0.08, size * 0.15);
    ctx.arc(-size * 0.2, size * 0.15, size * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#b84758";
    ctx.beginPath();
    ctx.arc(size * 0.25, size * 0.43, size * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "santaHat") {
    ctx.strokeStyle = "#fff4e0";
    ctx.lineWidth = size * 0.35;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-size * 0.69, size * 0.35);
    ctx.lineTo(size * 0.55, size * 0.35);
    ctx.stroke();
    ctx.fillStyle = "#fff4e0";
    ctx.beginPath();
    ctx.arc(size * 0.73, -size * 0.2, size * 0.23, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFlake(ctx: CanvasRenderingContext2D, flake: Flake) {
  const { x, y, size, phase, angle } = flake;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = 0.68 + Math.sin(phase * 1.8) * 0.18;
  ctx.beginPath();

  if (flake.kind !== "snow") {
    drawAccent(ctx, flake);
  } else if (size < 3.2) {
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.strokeStyle = flake.color.edge;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = flake.color.frost;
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
    ctx.strokeStyle = flake.color.edge;
    ctx.lineWidth = 2.3;
    ctx.stroke();
    ctx.strokeStyle = flake.color.frost;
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
      const count = Math.max(34, Math.min(96, Math.round(width * height / 17500)));
      flakes = Array.from({ length: count }, () => createFlake(width, random(0, height)));
      const decorations = Math.max(4, Math.min(6, Math.round(count / 16)));
      for (let index = 0; index < decorations; index++) {
        const y = (index + random(0.15, 0.85)) * height / decorations;
        flakes.push(createFlake(width, y, accents[index % accents.length]));
      }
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
          Object.assign(flake, createFlake(width, -EDGE, flake.kind));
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
