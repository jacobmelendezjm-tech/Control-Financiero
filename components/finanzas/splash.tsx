"use client"

import * as React from "react"

import { OrbeMark } from "@/components/finanzas/logo"
import { readPendingLogin } from "@/lib/pending-login"
import { cn } from "@/lib/utils"

const KEY = "orbe.splash"
const DURATION = 1100

/**
 * Apertura: el logo y el nombre sobre el fondo de la app, y fuera.
 * Una vez por sesión; un toque la salta; con «reducir movimiento» es más breve.
 */
export function Splash() {
  const [phase, setPhase] = React.useState<"show" | "leaving" | "gone">("show")
  const seenRef = React.useRef<boolean | null>(null)

  React.useEffect(() => {
    if (seenRef.current === null) {
      seenRef.current = false
      try {
        // Vuelve de copiar el código del correo: directo al formulario.
        seenRef.current = sessionStorage.getItem(KEY) === "1" || !!readPendingLogin()
        sessionStorage.setItem(KEY, "1")
      } catch {}
    }
    if (seenRef.current) {
      // Ya se vio en esta sesión: no repetir al recargar.
      setPhase("gone")
      return
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const t = setTimeout(() => setPhase("leaving"), reduce ? 500 : DURATION)
    return () => clearTimeout(t)
  }, [])

  React.useEffect(() => {
    if (phase !== "leaving") return
    const t = setTimeout(() => setPhase("gone"), 300)
    return () => clearTimeout(t)
  }, [phase])

  if (phase === "gone") return null
  return (
    <div
      role="presentation"
      onClick={() => setPhase("leaving")}
      className={cn("bg-sky fixed inset-0 z-[100] grid place-content-center justify-items-center gap-4", phase === "leaving" && "splash-out")}
    >
      <OrbeMark className="splash-pop size-24" />
      <p className="splash-rise font-heading text-4xl font-bold tracking-tight">Orbe</p>
    </div>
  )
}
