import * as React from "react"

import { cn } from "@/lib/utils"

/** Marca de Orbe: el anillo con barras de crecimiento sobre índigo. Mismo dibujo que app/icon.svg. */
export function OrbeMark({ className }: { className?: string }) {
  const id = React.useId().replace(/:/g, "")
  return (
    <svg viewBox="0 0 512 512" className={cn("shrink-0", className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7A70F7" />
          <stop offset="1" stopColor="#3D32C9" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="140" fill={`url(#${id}bg)`} />
      <circle cx="256" cy="256" r="146" fill="none" stroke="#fff" strokeWidth="32" />
      <rect x="188" y="262" width="34" height="64" rx="12" fill="#fff" opacity="0.6" />
      <rect x="239" y="226" width="34" height="100" rx="12" fill="#fff" opacity="0.8" />
      <rect x="290" y="186" width="34" height="140" rx="12" fill="#fff" />
    </svg>
  )
}

/** Solo el dibujo (anillo y barras), en el color del texto: para ponerlo sobre otra superficie. */
export function OrbeGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="92 92 328 328" className={cn("shrink-0", className)} role="img" aria-label="Orbe" fill="currentColor">
      <circle cx="256" cy="256" r="146" fill="none" stroke="currentColor" strokeWidth="32" />
      <rect x="188" y="262" width="34" height="64" rx="12" opacity="0.55" />
      <rect x="239" y="226" width="34" height="100" rx="12" opacity="0.78" />
      <rect x="290" y="186" width="34" height="140" rx="12" />
    </svg>
  )
}

export function OrbeWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <OrbeMark className="size-9" />
      <span className="font-heading text-xl font-bold tracking-tight">Orbe</span>
    </span>
  )
}
