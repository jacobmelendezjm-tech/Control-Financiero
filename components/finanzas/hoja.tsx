"use client"

import * as React from "react"

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"

/** Hoja con título fijo: sube desde abajo en el móvil y sale centrada en pantallas grandes. */
export function Hoja({
  open,
  onClose,
  titulo,
  descripcion,
  oculta,
  children,
}: {
  open: boolean
  onClose: () => void
  titulo: string
  descripcion: string
  /** La descripción se queda solo para lectores de pantalla. */
  oculta?: boolean
  children: React.ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex flex-col gap-0 overflow-hidden p-0 max-sm:top-[calc(var(--vvt,0px)+var(--vvh,100dvh))] max-sm:max-h-[calc(var(--vvh,100dvh)-3rem)] max-sm:max-w-full max-sm:-translate-y-full max-sm:rounded-b-none max-sm:duration-250 max-sm:data-open:slide-in-from-bottom-1/3 sm:max-w-lg">
        <div className="shrink-0 border-b px-5 py-5">
          <DialogTitle>{titulo}</DialogTitle>
        </div>
        <div data-lenis-prevent className="grid min-h-0 grid-cols-1 gap-4 overflow-y-auto overscroll-contain px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <DialogDescription className={oculta ? "sr-only" : undefined}>{descripcion}</DialogDescription>
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
