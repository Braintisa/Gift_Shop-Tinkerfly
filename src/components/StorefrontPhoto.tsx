"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type StorefrontPhotoProps = Omit<ImageProps, "src" | "loader" | "unoptimized" | "onError"> & {
  src?: string;
  fallback?: string;
};

function photoSource(value: string | undefined) {
  const source = value?.trim() ?? "";
  if (source.startsWith("/") && !source.startsWith("//")) return source;
  try {
    const url = new URL(source.startsWith("//") ? `https:${source}` : source);
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) return url.href;
  } catch {
    // Incomplete catalog data uses a placeholder.
  }
  return "";
}

function canOptimize(source: string) {
  if (source.startsWith("/")) return !/\.svg(?:\?|$)/i.test(source);
  const url = new URL(source);
  return url.origin === "https://i.ibb.co" && !url.search && !/\.svg$/i.test(url.pathname);
}

export default function StorefrontPhoto({ src, fallback = "/placeholder.svg", ...props }: StorefrontPhotoProps) {
  const [failedOptimized, setFailedOptimized] = useState<string>();
  const [failedOriginal, setFailedOriginal] = useState<string>();
  const requested = photoSource(src) || fallback;
  const source = requested === failedOriginal ? fallback : requested;
  const optimized = canOptimize(source) && source !== failedOptimized;

  return (
    <Image
      {...props}
      key={`${source}:${optimized}`}
      src={source}
      unoptimized={!optimized}
      onError={() => {
        if (optimized) setFailedOptimized(source);
        else if (source !== fallback) setFailedOriginal(source);
      }}
    />
  );
}
