"use client"

import * as React from "react"
import { Menu } from "@base-ui/react/menu"
import { CameraIcon, CheckIcon, EyeIcon, LoaderCircleIcon, Trash2Icon, UserRoundIcon, ZoomInIcon, ZoomOutIcon, type LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/lib/notify"
import { cn } from "@/lib/utils"

/*
 * Foto de perfil, como en IRONLOG: se recorta en cuadrado, se reduce a 256 px en JPEG (unos 15 KB) y
 * se guarda como texto en `settings.avatar`, así viaja con la cuenta como el resto de ajustes. Al
 * volver a dibujarla se pierden los datos ocultos de la original (ubicación, modelo de móvil…).
 */
const LADO = 256
const CALIDAD = 0.82
const ZOOM_MAX = 4

/** Foto redonda; sin foto, la inicial del nombre o el icono de persona. */
export function Avatar({ src, nombre, className }: { src?: string; nombre?: string; className?: string }) {
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-hero font-heading font-bold text-hero-foreground",
        className
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- imagen local en texto: next/image no aporta nada
        <img src={src} alt="" className="size-full object-cover" />
      ) : nombre ? (
        <span aria-hidden>{nombre.charAt(0).toUpperCase()}</span>
      ) : (
        <UserRoundIcon aria-hidden className="size-[45%]" />
      )}
    </span>
  )
}

/** La foto de la tarjeta de Perfil: sin foto abre el selector; con foto, un menú (ver, cambiar, quitar). */
export function FotoPerfil({
  src,
  nombre,
  onElegir,
  onVer,
  onQuitar,
}: {
  src?: string
  nombre: string
  onElegir: () => void
  onVer: () => void
  onQuitar: () => void
}) {
  const cara = (
    <>
      <Avatar src={src} nombre={nombre} className="size-24 text-4xl ring-4 ring-card" />
      <span aria-hidden className="absolute right-0 bottom-0 grid size-8 place-items-center rounded-full bg-hero text-hero-foreground ring-4 ring-card">
        <CameraIcon className="size-4" />
      </span>
    </>
  )
  const cls = "relative -mt-12 block w-fit rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
  if (!src)
    return (
      <button type="button" aria-label="Añadir una foto de perfil" onClick={onElegir} className={cls}>
        {cara}
      </button>
    )
  const opcion = (label: string, Icon: LucideIcon, onClick: () => void, peligro?: boolean) => (
    <Menu.Item
      onClick={onClick}
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl px-3 text-[15px] font-medium outline-none data-highlighted:bg-muted",
        peligro && "text-destructive"
      )}
    >
      <Icon aria-hidden className={cn("size-[18px]", !peligro && "text-primary")} /> {label}
    </Menu.Item>
  )
  return (
    <Menu.Root>
      <Menu.Trigger aria-label="Opciones de la foto de perfil" className={cls}>
        {cara}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="start" sideOffset={8} className="z-40">
          <Menu.Popup className="w-60 rounded-3xl bg-popover p-1.5 text-popover-foreground shadow-[0_24px_50px_-18px_rgb(20_20_60/0.45)] ring-1 ring-border outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95">
            {opcion("Ver la foto", EyeIcon, onVer)}
            {opcion("Cambiar la foto", CameraIcon, onElegir)}
            {opcion("Quitar la foto", Trash2Icon, onQuitar, true)}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

/**
 * Ajustar la foto antes de guardarla: se arrastra para encuadrar y se acerca con el deslizador, la
 * rueda o el pellizco (con teclado: flechas para mover, + y − para acercar). Lo que se ve en el
 * círculo es la foto final.
 */
export function AjustarFoto({ archivo, onGuardar, onError }: { archivo: File; onGuardar: (src: string) => void; onError: () => void }) {
  const ref = React.useRef<HTMLImageElement>(null)
  const [img, setImg] = React.useState<{ url: string; w: number; h: number } | null>(null)
  const [zoom, setZoom] = React.useState(1)
  const [pos, setPos] = React.useState({ x: 0, y: 0 })
  const dedos = React.useRef(new Map<number, { x: number; y: number }>())
  const arrastre = React.useRef<{ x: number; y: number } | null>(null)
  const pellizco = React.useRef<{ d: number; zoom: number } | null>(null)
  const fallo = React.useEffectEvent(() => {
    toast.error("No he podido leer esa imagen. Prueba con otra.")
    onError()
  })

  React.useEffect(() => {
    const url = URL.createObjectURL(archivo)
    let vivo = true
    const el = new Image()
    el.onload = () => vivo && setImg({ url, w: el.naturalWidth, h: el.naturalHeight })
    el.onerror = () => vivo && fallo()
    el.src = url
    return () => {
      vivo = false
      URL.revokeObjectURL(url)
    }
  }, [archivo])

  // Con zoom 1 la imagen cubre justo el círculo: nunca quedan huecos.
  const base = img ? LADO / Math.min(img.w, img.h) : 1
  const ancho = img ? img.w * base * zoom : LADO
  const alto = img ? img.h * base * zoom : LADO
  const limitar = (p: { x: number; y: number }, w = ancho, h = alto) => ({
    x: Math.min((w - LADO) / 2, Math.max(-(w - LADO) / 2, p.x)),
    y: Math.min((h - LADO) / 2, Math.max(-(h - LADO) / 2, p.y)),
  })
  const vista = limitar(pos)
  const acercar = (z: number) => {
    if (!img) return
    const nuevo = Math.min(ZOOM_MAX, Math.max(1, z))
    const k = nuevo / zoom
    setPos(limitar({ x: vista.x * k, y: vista.y * k }, img.w * base * nuevo, img.h * base * nuevo))
    setZoom(nuevo)
  }
  const distancia = () => {
    const [a, b] = [...dedos.current.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  const soltar = (e: React.PointerEvent) => {
    dedos.current.delete(e.pointerId)
    pellizco.current = null
    // Si queda un dedo tras pellizcar, sigue arrastrando desde donde está.
    const resto = [...dedos.current.values()][0]
    arrastre.current = resto ? { x: resto.x - vista.x, y: resto.y - vista.y } : null
  }

  const guardar = () => {
    const el = ref.current
    const lienzo = document.createElement("canvas")
    lienzo.width = lienzo.height = LADO
    const ctx = lienzo.getContext("2d")
    if (!el || !ctx) return onError()
    ctx.imageSmoothingQuality = "high"
    // Las imágenes con transparencia quedan sobre blanco (JPEG no la admite).
    ctx.fillStyle = "#fff"
    ctx.fillRect(0, 0, LADO, LADO)
    ctx.drawImage(el, (LADO - ancho) / 2 + vista.x, (LADO - alto) / 2 + vista.y, ancho, alto)
    onGuardar(lienzo.toDataURL("image/jpeg", CALIDAD))
  }

  return (
    <>
      <div
        role="application"
        tabIndex={0}
        aria-label="Encuadre de la foto. Flechas para mover, más y menos para acercar."
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
          if (dedos.current.size === 2) {
            pellizco.current = { d: distancia(), zoom }
            arrastre.current = null
          } else arrastre.current = { x: e.clientX - vista.x, y: e.clientY - vista.y }
        }}
        onPointerMove={(e) => {
          if (!dedos.current.has(e.pointerId)) return
          dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
          if (pellizco.current && dedos.current.size === 2) acercar((pellizco.current.zoom * distancia()) / pellizco.current.d)
          else if (arrastre.current) setPos(limitar({ x: e.clientX - arrastre.current.x, y: e.clientY - arrastre.current.y }))
        }}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onWheel={(e) => acercar(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08))}
        onKeyDown={(e) => {
          const paso = e.shiftKey ? 24 : 8
          const mover: Record<string, [number, number]> = { ArrowLeft: [paso, 0], ArrowRight: [-paso, 0], ArrowUp: [0, paso], ArrowDown: [0, -paso] }
          if (mover[e.key]) {
            e.preventDefault()
            setPos(limitar({ x: vista.x + mover[e.key][0], y: vista.y + mover[e.key][1] }))
          } else if (e.key === "+" || e.key === "=") acercar(zoom + 0.2)
          else if (e.key === "-") acercar(zoom - 0.2)
        }}
        className="relative mx-auto my-1 size-64 cursor-grab touch-none overflow-hidden rounded-full bg-muted ring-4 ring-primary/40 outline-none select-none focus-visible:ring-primary active:cursor-grabbing"
      >
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element -- vista previa local
          <img
            ref={ref}
            src={img.url}
            alt=""
            draggable={false}
            className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
            style={{ width: ancho, height: alto, transform: `translate(calc(-50% + ${vista.x}px), calc(-50% + ${vista.y}px))` }}
          />
        ) : (
          <LoaderCircleIcon className="absolute inset-0 m-auto size-6 animate-spin text-muted-foreground" />
        )}
      </div>
      <label className="mx-auto flex w-full max-w-xs items-center gap-3 text-muted-foreground">
        <ZoomOutIcon aria-hidden className="size-4 shrink-0" />
        <span className="sr-only">Acercar</span>
        <input type="range" min={1} max={ZOOM_MAX} step={0.01} value={zoom} onChange={(e) => acercar(Number(e.target.value))} className="h-8 w-full accent-primary" />
        <ZoomInIcon aria-hidden className="size-4 shrink-0" />
      </label>
      <Button size="lg" disabled={!img} onClick={guardar}>
        <CheckIcon /> Guardar foto
      </Button>
    </>
  )
}
