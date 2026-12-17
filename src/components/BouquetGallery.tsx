"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Minus, Plus, RotateCcw, ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import StorefrontPhoto from "@/components/StorefrontPhoto";

const gallerySizes = "(min-width: 1440px) 660px, (min-width: 768px) 52vw, 100vw";
const initialView = { zoom: 1, x: 0, y: 0 };

type Point = { x: number; y: number };

function gesture(points: Map<number, Point>) {
  const [first, second] = points.values();
  if (!second) return { center: first, distance: 0 };
  return {
    center: { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
    distance: Math.hypot(first.x - second.x, first.y - second.y),
  };
}

function ZoomablePhoto({ source, name }: { source: string; name: string }) {
  const viewport = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const [view, setView] = useState(initialView);

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    const active = pointers.current;
    if (!active.has(event.pointerId)) return;
    const before = gesture(active);
    active.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const after = gesture(active);
    const bounds = event.currentTarget.getBoundingClientRect();
    setView((current) => changeView(
      current, bounds, before.distance > 0 ? current.zoom * after.distance / before.distance : current.zoom,
      before.center, after.center,
    ));
  }

  useEffect(() => {
    const stage = viewport.current;
    if (!stage) return;
    const handleWheel = (event: WheelEvent) => {
      if (!event.deltaY) return;
      event.preventDefault();
      const bounds = stage.getBoundingClientRect();
      const point = { x: event.clientX, y: event.clientY };
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? bounds.height : 1);
      setView((current) => changeView(current, bounds, current.zoom * Math.exp(-delta * 0.003), point, point));
    };
    stage.addEventListener("wheel", handleWheel, { passive: false });
    return () => stage.removeEventListener("wheel", handleWheel);
  }, []);

  function stepZoom(delta: number) {
    const bounds = viewport.current?.getBoundingClientRect();
    if (!bounds) return;
    const center = { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
    setView((current) => changeView(current, bounds, current.zoom + delta, center, center));
  }

  return (
    <>
      <div className="bouquet-lightbox-mat">
        <div ref={viewport} className="bouquet-lightbox-viewport" data-zoomed={view.zoom > 1} role="region"
          aria-label="Bouquet photo. Use the wheel or pinch to zoom. Drag to move the zoomed photo."
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
          }}
          onPointerMove={movePointer}
          onLostPointerCapture={(event) => pointers.current.delete(event.pointerId)}
        >
          <StorefrontPhoto src={source} alt="" aria-hidden="true" width={96} height={120} sizes="96px"
            className="bouquet-lightbox-backdrop" draggable={false} />
          <StorefrontPhoto src={source} alt={name} width={1200} height={1400} sizes="(min-width: 800px) 720px, 90vw"
            className="relative h-full w-full object-contain" draggable={false}
            style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }} />
        </div>
      </div>
      <div className="bouquet-lightbox-toolbar" role="group" aria-label="Photo zoom">
        <button type="button" className="bouquet-zoom-control" aria-label="Zoom out" disabled={view.zoom === 1} onClick={() => stepZoom(-0.5)}><Minus size={18} aria-hidden="true" /></button>
        <output aria-live="polite" className="min-w-12 text-center text-sm tabular-nums">{Math.round(view.zoom * 100)}%</output>
        <button type="button" className="bouquet-zoom-control" aria-label="Zoom in" disabled={view.zoom === 3} onClick={() => stepZoom(0.5)}><Plus size={18} aria-hidden="true" /></button>
        <button type="button" className="bouquet-zoom-control" aria-label="Reset zoom" disabled={view.zoom === 1} onClick={() => setView(initialView)}><RotateCcw size={17} aria-hidden="true" /></button>
      </div>
    </>
  );
}

function changeView(current: typeof initialView, bounds: DOMRect, targetZoom: number, from: Point, to: Point) {
  const zoom = Math.min(3, Math.max(1, targetZoom));
  const scale = zoom / current.zoom;
  const horizontalLimit = bounds.width * (zoom - 1) / 2;
  const verticalLimit = bounds.height * (zoom - 1) / 2;
  const x = to.x - from.x + (from.x - bounds.left - bounds.width / 2) * (1 - scale) + current.x * scale;
  const y = to.y - from.y + (from.y - bounds.top - bounds.height / 2) * (1 - scale) + current.y * scale;
  return { zoom, x: Math.max(-horizontalLimit, Math.min(horizontalLimit, x)), y: Math.max(-verticalLimit, Math.min(verticalLimit, y)) };
}

export default function BouquetGallery({ images, name }: { images: string[]; name: string }) {
  const [selected, setSelected] = useState(0);
  const source = images[selected];

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="bouquet-gallery-frame flex flex-1 flex-col">
        {source ? (
          <Dialog>
            <DialogTrigger asChild>
              <button type="button" className="bouquet-gallery-trigger group flex-1" aria-label={`Open photo ${selected + 1} of ${name}`}>
                <StorefrontPhoto src={source} alt={name} width={720} height={850} loading={selected === 0 ? "eager" : undefined}
                  fetchPriority={selected === 0 ? "high" : undefined} sizes={gallerySizes} className="bouquet-gallery-image" />
                <span className="bouquet-gallery-zoom"><ZoomIn size={18} aria-hidden="true" /></span>
              </button>
            </DialogTrigger>
            <DialogContent className="bouquet-lightbox w-[94vw] max-w-3xl gap-3 rounded-[1.5rem] p-3 sm:gap-4 sm:p-5" aria-describedby={undefined}>
              <DialogTitle className="px-2 pr-12 font-display text-xl leading-snug sm:text-2xl">{name}</DialogTitle>
              <ZoomablePhoto source={source} name={name} />
            </DialogContent>
          </Dialog>
        ) : (
          <StorefrontPhoto alt="" width={720} height={850} sizes={gallerySizes} className="bouquet-gallery-image" />
        )}
      </div>
      {images.length > 1 && (
        <div className="flex flex-wrap gap-2" aria-label="Bouquet photos" role="group">
          {images.map((image, index) => (
            <button key={image} type="button" aria-label={`Select photo ${index + 1}`} aria-pressed={index === selected}
              onClick={() => setSelected(index)} className="bouquet-gallery-thumb">
              <StorefrontPhoto src={image} alt="" width={100} height={100} sizes="72px" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
