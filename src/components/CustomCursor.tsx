import { useEffect, useRef } from "react";

const interactiveSelector =
  "a[href], button:enabled, [role='button']:not([aria-disabled='true']), .card-product, .cursor-pointer";

const CustomCursor = () => {
  const haloRef = useRef<HTMLDivElement>(null);
  const rippleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const halo = haloRef.current;
    const ripple = rippleRef.current;
    if (!halo || !ripple) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pulse: Animation | undefined;

    const hide = () => {
      delete halo.dataset.visible;
      pulse?.cancel();
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reducedMotion.matches) {
        hide();
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      halo.style.translate = `${event.clientX}px ${event.clientY}px`;
      halo.dataset.interactive = String(Boolean(target?.closest(interactiveSelector)));
      halo.dataset.visible = "true";
    };

    const press = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0 || reducedMotion.matches) return;

      ripple.style.translate = `${event.clientX}px ${event.clientY}px`;
      pulse?.cancel();
      pulse = ripple.animate(
        [
          { opacity: 0.75, transform: "translate(-50%, -50%) scale(0.55)" },
          { opacity: 0, transform: "translate(-50%, -50%) scale(1.9)" },
        ],
        { duration: 430, easing: "cubic-bezier(0.2, 0.65, 0.3, 1)" },
      );
    };

    const leave = (event: PointerEvent) => {
      if (event.relatedTarget === null) hide();
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", move, { passive: true });
    window.addEventListener("pointerout", leave);
    window.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("blur", hide);
    reducedMotion.addEventListener("change", hide);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", move);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("blur", hide);
      reducedMotion.removeEventListener("change", hide);
      hide();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none motion-reduce:hidden">
      <div
        ref={haloRef}
        data-cursor-halo
        className="group fixed left-0 top-0 z-[9999] opacity-0 transition-opacity duration-150 data-[visible=true]:opacity-100"
      >
        <div className="size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/50 bg-primary/5 transition-[transform,background-color,border-color] duration-200 group-data-[interactive=true]:scale-150 group-data-[interactive=true]:border-primary/80 group-data-[interactive=true]:bg-primary/15" />
      </div>
      <div
        ref={rippleRef}
        data-cursor-ripple
        className="fixed left-0 top-0 z-[9999] size-10 rounded-full border-2 border-primary/80 opacity-0"
      />
    </div>
  );
};

export default CustomCursor;
