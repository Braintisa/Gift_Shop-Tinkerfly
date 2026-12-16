"use client";

import { useState } from "react";
import { Minus, Plus, RotateCcw, ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import StorefrontPhoto from "@/components/StorefrontPhoto";

const gallerySizes = "(min-width: 1440px) 660px, (min-width: 768px) 52vw, 100vw";

export default function BouquetGallery({ images, name }: { images: string[]; name: string }) {
  const [selected, setSelected] = useState(0);
  const [zoom, setZoom] = useState(1);
  const source = images[selected];

  return (
    <div className="space-y-3">
      <div className="bouquet-gallery-frame">
        {source ? (
          <Dialog onOpenChange={() => setZoom(1)}>
            <DialogTrigger asChild>
              <button type="button" className="bouquet-gallery-trigger group" aria-label={`Open photo ${selected + 1} of ${name}`}>
                <StorefrontPhoto src={source} alt={name} width={720} height={850} loading={selected === 0 ? "eager" : undefined}
                  fetchPriority={selected === 0 ? "high" : undefined} sizes={gallerySizes} className="bouquet-gallery-image" />
                <span className="bouquet-gallery-zoom"><ZoomIn size={18} aria-hidden="true" /></span>
              </button>
            </DialogTrigger>
            <DialogContent className="w-[94vw] max-w-5xl gap-3 rounded-2xl p-3 sm:p-5" aria-describedby={undefined}>
              <DialogTitle className="pr-8 font-display">{name}</DialogTitle>
              <div className="bouquet-lightbox-viewport" tabIndex={0} role="region" aria-label="Photo. Scroll to pan when zoomed.">
                <div style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}>
                  <StorefrontPhoto src={source} alt={name} width={1200} height={1400} sizes="(min-width: 1024px) 1200px, 100vw"
                    className="h-full w-full object-contain" />
                </div>
              </div>
              <div className="flex items-center justify-center gap-2">
                <button type="button" className="bouquet-zoom-control" aria-label="Zoom out" disabled={zoom === 1} onClick={() => setZoom((value) => Math.max(1, value - 0.5))}><Minus size={18} aria-hidden="true" /></button>
                <output aria-live="polite" className="min-w-12 text-center text-sm tabular-nums">{zoom * 100}%</output>
                <button type="button" className="bouquet-zoom-control" aria-label="Zoom in" disabled={zoom === 3} onClick={() => setZoom((value) => Math.min(3, value + 0.5))}><Plus size={18} aria-hidden="true" /></button>
                <button type="button" className="bouquet-zoom-control" aria-label="Reset zoom" disabled={zoom === 1} onClick={() => setZoom(1)}><RotateCcw size={17} aria-hidden="true" /></button>
              </div>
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
