"use client"

import * as React from "react"
import {
  BriefcaseIcon,
  BusIcon,
  ChevronDownIcon,
  CircleDollarSignIcon,
  CoffeeIcon,
  GiftIcon,
  GraduationCapIcon,
  HandCoinsIcon,
  HeartPulseIcon,
  HomeIcon,
  PackageIcon,
  RepeatIcon,
  ShirtIcon,
  ShoppingCartIcon,
  SmartphoneIcon,
  SparklesIcon,
  TicketIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

const CAT_ICON: Record<string, LucideIcon> = {
  casa: HomeIcon,
  super: ShoppingCartIcon,
  transporte: BusIcon,
  facturas: SmartphoneIcon,
  estudios: GraduationCapIcon,
  salud: HeartPulseIcon,
  comer: CoffeeIcon,
  ocio: TicketIcon,
  ropa: ShirtIcon,
  subs: RepeatIcon,
  regalos: GiftIcon,
  "otros-g": PackageIcon,
  nomina: BriefcaseIcon,
  extras: SparklesIcon,
  ayudas: HandCoinsIcon,
  "otros-i": WalletIcon,
}

export function CatIcon({ id, income, className }: { id: string; income?: boolean; className?: string }) {
  const Icon = CAT_ICON[id] || CircleDollarSignIcon
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-2xl",
        income ? "bg-pos/12 text-pos" : "bg-secondary text-primary",
        className
      )}
    >
      <Icon className="size-5" strokeWidth={1.9} />
    </span>
  )
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mt-2 mb-3 flex min-h-8 items-center justify-between gap-3 px-1">
      <h2 className="font-heading text-lg font-semibold tracking-tight">{children}</h2>
      {action}
    </div>
  )
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("text-[13px] font-medium text-muted-foreground", className)}>
      {children}
    </p>
  )
}

export function Chip({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode
  tone?: "neutral" | "good" | "bad" | "gold"
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        tone === "neutral" && "bg-secondary text-secondary-foreground",
        tone === "good" && "bg-good/12 text-good",
        tone === "bad" && "bg-bad/12 text-bad",
        tone === "gold" && "bg-gold-soft text-gold-ink",
        className
      )}
    >
      {children}
    </span>
  )
}

/** Ficha de dato: icono y etiqueta arriba, valor grande y una nota corta debajo. */
export function Stat({
  icon: Icon,
  label,
  value,
  sub,
  className,
}: {
  icon?: LucideIcon
  label: string
  value: React.ReactNode
  sub?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("surface grid min-w-0 content-start gap-1 rounded-[22px] p-4", className)}>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {Icon ? <Icon className="size-4 shrink-0" strokeWidth={1.9} /> : null}
        {label}
      </span>
      <span className="truncate font-heading text-xl font-bold tracking-tight tabular-nums">{value}</span>
      {sub ? <span className="text-xs text-muted-foreground">{sub}</span> : null}
    </div>
  )
}

/**
 * Importe con la parte entera grande y el símbolo y los céntimos pequeños.
 * `text` es un importe ya formateado (eur, eurM, eurS, eur0).
 */
export function Money({ text, className }: { text: string; className?: string }) {
  const m = /^(\D*)([\d.\s]*\d)(,\d+)?(.*)$/.exec(text)
  if (!m) return <span className={className}>{text}</span>
  const small = "text-[max(0.52em,12px)] font-semibold tracking-normal opacity-70"
  // El signo va del mismo tamaño que la cifra; el símbolo de delante ($, US$), pequeño.
  const sign = /^[+\u2212-]/.test(m[1]) ? m[1][0] : ""
  const pre = m[1].slice(sign.length)
  return (
    <span className={cn("whitespace-nowrap tabular-nums", className)}>
      {sign}
      {pre ? <span className={small}>{pre}</span> : null}
      {m[2]}
      <span className={small}>
        {m[3]}
        {m[4]}
      </span>
    </span>
  )
}

/**
 * Tarjeta principal de cada pantalla: una cifra protagonista. Con `more`, una pestaña
 * con flecha en el borde de abajo despliega el detalle.
 */
export function HeroCard({
  label,
  amount,
  action,
  children,
  more,
  moreLabel = "Ver detalle",
  moreTour,
  className,
  ...rest
}: {
  label: React.ReactNode
  /** Importe o cifra ya formateada. */
  amount: string
  action?: React.ReactNode
  children?: React.ReactNode
  more?: React.ReactNode
  moreLabel?: string
  moreTour?: string
} & Omit<React.ComponentProps<"section">, "children">) {
  const [open, setOpen] = React.useState(false)
  const id = React.useId()
  // Con importes muy largos (p. ej. millones de pesos) la cifra encoge para caber en la tarjeta.
  const n = amount.length
  return (
    <section
      {...rest}
      className={cn("surface-solid @container relative min-w-0 rounded-[30px] p-5", more && "mb-5", className)}
    >
      <div className="flex min-h-8 items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground first-letter:uppercase">{label}</p>
        {action}
      </div>
      <p
        className="mt-2 font-heading text-[56px] leading-none font-bold tracking-[-0.045em]"
        style={n > 9 ? { fontSize: `min(56px, calc(100cqw / ${(n * 0.5).toFixed(2)}))` } : undefined}
      >
        <Money text={amount} />
      </p>
      {children}
      {more ? (
        <>
          {open ? (
            <div id={id} className="view-in mt-5 border-t pt-4">
              {more}
            </div>
          ) : null}
          <button
            type="button"
            data-tour={moreTour}
            aria-expanded={open}
            aria-controls={open ? id : undefined}
            aria-label={open ? "Ocultar detalle" : moreLabel}
            onClick={() => setOpen(!open)}
            className="absolute top-full left-1/2 grid h-6 w-16 -translate-x-1/2 place-items-center rounded-b-[20px] bg-card shadow-[0_10px_14px_-10px_var(--shade)] outline-none after:absolute after:-inset-x-4 after:-top-3 after:-bottom-3 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronDownIcon className={cn("-mt-1 size-5 transition-transform", open && "rotate-180")} strokeWidth={2.4} />
          </button>
        </>
      ) : null}
    </section>
  )
}

/** Fila de lista: icono, título, nota y cifra a la derecha. */
export function ListRow({
  icon,
  title,
  badge,
  sub,
  amount,
  amountClass,
  right,
  onClick,
  className,
}: {
  icon: React.ReactNode
  title: React.ReactNode
  badge?: React.ReactNode
  sub?: React.ReactNode
  amount?: string
  amountClass?: string
  right?: React.ReactNode
  onClick?: () => void
  className?: string
}) {
  const body = (
    <>
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold tracking-tight">{title}</span>
        {sub || badge ? (
          <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            {badge}
            <span className="truncate">{sub}</span>
          </span>
        ) : null}
      </span>
      {amount ? <Money text={amount} className={cn("font-heading text-[17px] font-bold tracking-tight", amountClass)} /> : null}
      {right}
    </>
  )
  const cls = cn("flex w-full items-center gap-3 px-3 py-2.5 text-left text-[15px]", className)
  return onClick ? (
    <button type="button" onClick={onClick} className={cn(cls, "transition-colors hover:bg-muted/50")}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  )
}

/** Selector de dos o más opciones en forma de píldora. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T
  onChange: (v: T) => void
  options: readonly (readonly [T, string])[]
  label: string
  className?: string
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex gap-1 rounded-full bg-muted p-1", className)}>
      {options.map(([v, l]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={cn(
            "h-9 flex-1 rounded-full px-4 text-sm font-semibold text-muted-foreground transition-colors",
            value === v && "bg-card text-foreground shadow-[0_2px_8px_-2px_var(--shade)]"
          )}
        >
          {l}
        </button>
      ))}
    </div>
  )
}

export interface BarDatum {
  key: string
  label: string
  value: number
  /** Texto que se muestra al tocar la barra y que lee el lector de pantalla. */
  display: string
  highlight?: boolean
  muted?: boolean
}

/** Barras verticales de una sola serie. Toca o pasa por encima para ver el valor. */
export function MiniBars({
  data,
  height = 120,
  className,
  onSelect,
}: {
  data: BarDatum[]
  height?: number
  className?: string
  onSelect?: (key: string) => void
}) {
  const [active, setActive] = React.useState<string | null>(null)
  const max = Math.max(1, ...data.map((d) => d.value))
  return (
    <div className={cn("grid", className)}>
      <div
        className="grid items-end gap-1.5"
        style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`, height }}
        onMouseLeave={() => setActive(null)}
      >
        {data.map((d) => {
          const h = d.value > 0 ? Math.max(6, (d.value / max) * (height - 26)) : 4
          const on = active === d.key
          return (
            <button
              key={d.key}
              type="button"
              aria-label={`${d.label}: ${d.display}`}
              onMouseEnter={() => setActive(d.key)}
              onFocus={() => setActive(d.key)}
              onBlur={() => setActive(null)}
              onClick={() => {
                setActive(d.key)
                onSelect?.(d.key)
              }}
              className="group relative flex h-full flex-col items-center justify-end outline-none"
            >
              <span
                className={cn(
                  "pointer-events-none absolute z-10 rounded-full bg-foreground px-2 py-0.5 text-[10px] tabular-nums font-semibold whitespace-nowrap text-background opacity-0 shadow transition-opacity",
                  on && "opacity-100"
                )}
                style={{ bottom: h + 6 }}
              >
                {d.display}
              </span>
              <span
                className={cn(
                  "w-full max-w-7 rounded-[8px] transition-[background-color,filter]",
                  d.highlight ? "bg-hero" : d.muted ? "bg-muted-foreground/20" : "bg-hero/25 dark:bg-hero/45",
                  on && "brightness-90 dark:brightness-125",
                  "group-focus-visible:ring-2 group-focus-visible:ring-ring"
                )}
                style={{ height: h }}
              />
            </button>
          )
        })}
      </div>
      <div className="mt-1.5 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}>
        {data.map((d) => (
          <span
            key={d.key}
            className={cn(
              "truncate text-center text-[11px] text-muted-foreground",
              d.highlight && "font-semibold text-foreground"
            )}
          >
            {d.label}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Barra de progreso fina con color de estado. */
export function Meter({
  value,
  tone = "primary",
  className,
  label,
}: {
  value: number
  tone?: "primary" | "gold" | "good" | "warn" | "bad"
  className?: string
  label?: string
}) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(Math.max(0, Math.min(1, value)) * 100)}
      className={cn("h-2 overflow-hidden rounded-full bg-muted", className)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-500",
          tone === "primary" && "bg-primary",
          tone === "gold" && "bg-gold",
          tone === "good" && "bg-good",
          tone === "warn" && "bg-warn",
          tone === "bad" && "bg-bad"
        )}
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }}
      />
    </div>
  )
}

export const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"]
export const WEEKDAY_NAMES = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]

/** Anima un número desde 0 hasta su valor la primera vez que se muestra. */
export function useCountUp(value: number, ms = 900) {
  const [anim, setAnim] = React.useState<number | null>(() =>
    typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : null
  )
  const target = React.useRef(value)
  React.useEffect(() => {
    target.current = value
  }, [value])
  React.useEffect(() => {
    if (anim === null) return
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms)
      if (p >= 1) return setAnim(null)
      setAnim(Math.round(target.current * (1 - Math.pow(1 - p, 3))))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // Solo la primera vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return anim ?? value
}
