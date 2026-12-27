"use client"

import * as React from "react"
import {
  BellIcon,
  CalendarClockIcon,
  CameraIcon,
  ChevronRightIcon,
  ClipboardListIcon,
  CloudIcon,
  CoinsIcon,
  CopyIcon,
  DownloadIcon,
  FileJsonIcon,
  LifeBuoyIcon,
  MoonIcon,
  PencilIcon,
  PlayCircleIcon,
  PlusIcon,
  RepeatIcon,
  Share2Icon,
  ShareIcon,
  SmartphoneIcon,
  SmileIcon,
  SquarePlusIcon,
  TagsIcon,
  Trash2Icon,
  UploadIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react"
import { useTheme } from "next-themes"

import { AccountCard } from "@/components/finanzas/account-card"
import { NativeSelect } from "@/components/finanzas/dialogs"
import { AjustarFoto, FotoPerfil } from "@/components/finanzas/foto-perfil"
import { Hoja } from "@/components/finanzas/hoja"
import { CatIcon } from "@/components/finanzas/kit"
import { MonedaPicker } from "@/components/finanzas/moneda-picker"
import { RemindersCard } from "@/components/finanzas/reminders-card"
import { LegalLinks } from "@/components/legal-links"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import type { Cloud } from "@/hooks/use-cloud"
import type { Reminders } from "@/hooks/use-reminders"
import { catMap, eur, fmtPlain, MINUS, MONEDAS, sim, type Category, type FinanceData, type Moneda, type Recurring } from "@/lib/finance"
import { toast } from "@/lib/notify"
import { useThemeSwitch } from "@/lib/theme-transition"
import { cn } from "@/lib/utils"
import { modoOf } from "@/lib/work"

/** Ajustes que se abren en una hoja desde Perfil. */
export type Seccion = "cuenta" | "perfil" | "moneda" | "saldo" | "fijos" | "categorias" | "recordatorios" | "instalar" | "datos" | "ver-foto" | "ajustar-foto"

/** Título y explicación de cada hoja (la de la cuenta ya se explica sola: solo para lectores de pantalla). */
const TITULO: Record<Seccion, { t: string; d: string; oculta?: boolean }> = {
  cuenta: { t: "Cuenta y nube", d: "Tu sesión y la copia de tus datos en la nube.", oculta: true },
  perfil: { t: "Editar perfil", d: "Así te saludo al abrir la app." },
  moneda: { t: "Moneda", d: "En la que apuntas y ves todos tus importes. Cambiarla no convierte lo que ya tienes apuntado." },
  saldo: { t: "Saldo inicial", d: "Lo que tenías en tu cuenta el día que empezaste a apuntar. Se suma a tu saldo total." },
  fijos: { t: "Fijos mensuales", d: "Lo que se repite cada mes: nómina, alquiler, móvil… En Inicio te recuerdo los que faltan por apuntar." },
  categorias: { t: "Categorías", d: "Cambia el nombre escribiendo encima. «Necesidad» o «Deseo» decide cómo cuenta en la regla 50/30/20." },
  recordatorios: { t: "Recordatorios", d: "Notificaciones aunque no tengas la app abierta, para que no se te olvide controlar tus finanzas." },
  instalar: { t: "Instalar la app", d: "Se abre como una app, a pantalla completa y sin conexión." },
  datos: { t: "Tus datos son tuyos", d: "El CSV se abre directamente en Excel. La copia completa guarda también metas, fijos y presupuestos." },
  "ver-foto": { t: "Foto de perfil", d: "Tu foto de perfil.", oculta: true },
  "ajustar-foto": { t: "Ajustar la foto", d: "Arrastra para encuadrar y acerca con el deslizador o pellizcando." },
}

type Pwa = { canInstall: boolean; installed: boolean; ios: boolean; install: () => Promise<boolean> }

/**
 * Perfil: todo lo de la cuenta y la configuración en una sola pantalla, como en IRONLOG. Arriba tu
 * tarjeta y debajo grupos de filas (icono, texto, valor y flecha) que abren cada ajuste en una hoja.
 * La hoja abierta la guarda FinanzasApp (`seccion`): así se esconde mientras hay otro diálogo delante
 * (`tapada`) y vuelve al cerrarlo.
 */
export function PerfilView({
  data,
  memory,
  seccion,
  onSeccion,
  tapada,
  perfilHecho,
  cloud,
  reminders,
  pwa,
  buddyOn,
  onBuddy,
  onTour,
  onCuestionario,
  onNombre,
  onFoto,
  onMoneda,
  onSaldo,
  onJornada,
  onNewRec,
  onEditRec,
  onToggleRec,
  onNewCat,
  onRenameCat,
  onGroupCat,
  onDeleteCat,
  onExportCSV,
  onExportJSON,
  onCopyCSV,
  onImport,
  onWipe,
}: {
  data: FinanceData
  memory: boolean
  seccion: Seccion | null
  onSeccion: (s: Seccion | null) => void
  tapada: boolean
  perfilHecho: boolean
  cloud: Cloud
  reminders: Reminders
  pwa: Pwa
  buddyOn: boolean
  onBuddy: (on: boolean) => void
  onTour: () => void
  onCuestionario: () => void
  onNombre: (n: string) => void
  onFoto: (src: string | null) => void
  onMoneda: (m: Moneda) => void
  onSaldo: (raw: string) => void
  onJornada: () => void
  onNewRec: () => void
  onEditRec: (r: Recurring) => void
  onToggleRec: (id: string, on: boolean) => void
  onNewCat: () => void
  onRenameCat: (id: string, name: string) => void
  onGroupCat: (id: string, g: "nec" | "des") => void
  onDeleteCat: (c: Category) => void
  onExportCSV: () => void
  onExportJSON: () => void
  onCopyCSV: () => void
  onImport: (f: File) => void
  onWipe: () => void
}) {
  const { resolvedTheme } = useTheme()
  const switchTheme = useThemeSwitch()
  const s = data.settings
  const cfg = data.work.cfg
  const movs = Object.values(data.months).reduce((a, m) => a + m.length, 0)
  const cerrar = () => onSeccion(null)
  // Al cerrar se conserva la última hoja mientras dura la animación de salida.
  const [ultima, setUltima] = React.useState<Seccion>("cuenta")
  if (seccion && seccion !== ultima) setUltima(seccion)
  const titulo = TITULO[seccion ?? ultima]
  const selector = React.useRef<HTMLInputElement>(null)
  const [archivo, setArchivo] = React.useState<File | null>(null)
  const elegirFoto = () => selector.current?.click()

  return (
    <div className="view-in mx-auto grid max-w-2xl grid-cols-1 gap-6">
      <Tarjeta
        nombre={s.nombre}
        foto={s.avatar}
        onElegirFoto={elegirFoto}
        onVerFoto={() => onSeccion("ver-foto")}
        onQuitarFoto={() => onFoto(null)}
        correo={cloud.user?.email ?? null}
        moneda={s.moneda}
        movs={movs}
        meses={Object.keys(data.months).length}
        metas={data.goals.length}
        onEditar={() => onSeccion("perfil")}
      />

      <input
        ref={selector}
        type="file"
        accept="image/*"
        hidden
        aria-label="Elegir una foto de perfil"
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ""
          if (!f) return
          if (!f.type.startsWith("image/")) return toast.error("Elige una imagen.")
          setArchivo(f)
          onSeccion("ajustar-foto")
        }}
      />

      {memory ? (
        <p role="alert" className="rounded-[22px] bg-bad/12 px-5 py-4 text-sm font-medium text-bad">
          Ahora mismo no se está guardando nada: si cierras la página, se pierde. Descarga una copia antes de salir.
        </p>
      ) : null}

      <Grupo titulo="Tu cuenta">
        {cloud.enabled ? (
          <Fila icon={CloudIcon} label="Cuenta y nube" value={cloud.user ? "Conectada" : "Sin cuenta"} onClick={() => onSeccion("cuenta")} />
        ) : null}
        <Fila icon={PencilIcon} label="Editar perfil" value={s.nombre || undefined} onClick={() => onSeccion("perfil")} />
        <Fila icon={ClipboardListIcon} label="Cuestionario de bienvenida" value={perfilHecho ? "Hecho" : "Pendiente"} onClick={onCuestionario} />
      </Grupo>

      <Grupo titulo="Tu dinero y tu trabajo">
        <Fila icon={CoinsIcon} label="Moneda" value={MONEDAS[s.moneda].nombre} onClick={() => onSeccion("moneda")} />
        <Fila icon={WalletIcon} label="Saldo inicial" value={eur(s.saldoInicial || 0)} onClick={() => onSeccion("saldo")} />
        <Fila icon={RepeatIcon} label="Fijos mensuales" value={s.recs.length ? String(s.recs.length) : "Ninguno"} onClick={() => onSeccion("fijos")} />
        <Fila icon={TagsIcon} label="Categorías" value={String(s.cats.length)} onClick={() => onSeccion("categorias")} />
        <Fila
          icon={CalendarClockIcon}
          label="Tu jornada"
          value={modoOf(cfg) === "turnos" ? "Por turnos" : `${String(cfg.horasSemana).replace(".", ",")} h a la semana`}
          onClick={onJornada}
        />
      </Grupo>

      <Grupo titulo="Preferencias">
        <Fila
          icon={BellIcon}
          label="Recordatorios"
          value={reminders.on ? "Activados" : "Desactivados"}
          onClick={() => onSeccion("recordatorios")}
        />
        <Interruptor icon={MoonIcon} label="Modo oscuro" checked={resolvedTheme === "dark"} onChange={(el) => switchTheme(el)} />
        <Interruptor icon={SmileIcon} label="Mostrar a Orbi en la app" checked={buddyOn} onChange={() => onBuddy(!buddyOn)} />
        <Fila icon={PlayCircleIcon} label="Ver el tutorial" onClick={onTour} />
      </Grupo>

      <Grupo titulo="Tus datos">
        <Fila
          icon={DownloadIcon}
          label="Exportar y copias"
          value={`${movs} ${movs === 1 ? "movimiento" : "movimientos"}`}
          onClick={() => onSeccion("datos")}
        />
        <Fila icon={Trash2Icon} label="Borrar todos mis datos" peligro onClick={onWipe} />
      </Grupo>

      <Grupo titulo="Orbe">
        {pwa.installed ? null : (
          <Fila
            icon={SmartphoneIcon}
            label="Instalar la app"
            onClick={() => (pwa.canInstall ? void pwa.install() : onSeccion("instalar"))}
          />
        )}
        <Fila icon={Share2Icon} label="Compartir Orbe" href="/descargar" />
        <Fila icon={LifeBuoyIcon} label="Ayuda" href="mailto:soporte.moneycare.orbe@gmail.com" />
      </Grupo>

      <LegalLinks className="justify-items-center px-1 text-center [&_nav]:justify-center" />

      <Hoja open={!!seccion && !tapada} onClose={cerrar} titulo={titulo.t} descripcion={titulo.d} oculta={titulo.oculta}>
        {seccion === "cuenta" ? (
          <AccountCard cloud={cloud} />
        ) : seccion === "perfil" ? (
          <Nombre
            nombre={s.nombre}
            onGuardar={(n) => {
              onNombre(n)
              cerrar()
            }}
          />
        ) : seccion === "moneda" ? (
          <MonedaPicker value={s.moneda} onChange={onMoneda} />
        ) : seccion === "saldo" ? (
          <Saldo
            valor={fmtPlain(s.saldoInicial || 0)}
            onGuardar={(v) => {
              onSaldo(v)
              cerrar()
            }}
          />
        ) : seccion === "fijos" ? (
          <Fijos data={data} onNew={onNewRec} onEdit={onEditRec} onToggle={onToggleRec} />
        ) : seccion === "categorias" ? (
          <Categorias cats={s.cats} onNew={onNewCat} onRename={onRenameCat} onGroup={onGroupCat} onDelete={onDeleteCat} />
        ) : seccion === "recordatorios" ? (
          <RemindersCard r={reminders} />
        ) : seccion === "instalar" ? (
          <Instalar ios={pwa.ios} />
        ) : seccion === "datos" ? (
          <Datos
            movs={movs}
            enNube={!!cloud.user}
            onCSV={onExportCSV}
            onJSON={onExportJSON}
            onCopiar={onCopyCSV}
            onImport={onImport}
          />
        ) : seccion === "ajustar-foto" && archivo ? (
          <AjustarFoto
            archivo={archivo}
            onError={cerrar}
            onGuardar={(src) => {
              onFoto(src)
              cerrar()
            }}
          />
        ) : seccion === "ver-foto" && s.avatar ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- imagen local en texto */}
            <img src={s.avatar} alt="Tu foto de perfil" className="mx-auto aspect-square w-full max-w-72 rounded-[28px] object-cover" />
            <Button size="lg" onClick={elegirFoto}>
              <CameraIcon /> Cambiar la foto
            </Button>
          </>
        ) : null}
      </Hoja>
    </div>
  )
}

/** Tarjeta de arriba: portada de color, foto, nombre, etiquetas y tres cifras. */
function Tarjeta({
  nombre,
  foto,
  onElegirFoto,
  onVerFoto,
  onQuitarFoto,
  correo,
  moneda,
  movs,
  meses,
  metas,
  onEditar,
}: {
  nombre: string
  foto?: string
  onElegirFoto: () => void
  onVerFoto: () => void
  onQuitarFoto: () => void
  correo: string | null
  moneda: Moneda
  movs: number
  meses: number
  metas: number
  onEditar: () => void
}) {
  const cifras = [
    [movs, movs === 1 ? "movimiento" : "movimientos"],
    [meses, meses === 1 ? "mes" : "meses"],
    [metas, metas === 1 ? "meta" : "metas"],
  ] as const
  return (
    <section aria-labelledby="perfil-nombre" className="surface-solid overflow-hidden rounded-[28px]">
      <div aria-hidden className="portada-perfil relative h-32 overflow-hidden sm:h-40">
        <span className="esfera -bottom-10 left-[36%] size-28 [--c1:color-mix(in_oklab,var(--hero)_25%,white)] [--c2:color-mix(in_oklab,var(--hero)_65%,white)]" />
        <span className="esfera top-4 left-[62%] size-11 [--c1:color-mix(in_oklab,var(--gold)_40%,white)] [--c2:var(--gold)]" />
        <span className="esfera -top-8 right-[6%] size-24 [--c1:var(--glow)] [--c2:var(--hero)]" />
      </div>
      <div className="px-5 pb-5 sm:px-7 sm:pb-7">
        <FotoPerfil src={foto} nombre={nombre} onElegir={onElegirFoto} onVer={onVerFoto} onQuitar={onQuitarFoto} />
        <h2 id="perfil-nombre" className="mt-3 font-heading text-[28px] leading-tight font-bold tracking-tight break-words">
          {nombre || "Tu perfil"}
        </h2>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">{correo || "Tus datos están solo en este dispositivo"}</p>
        <ul aria-label="Resumen" className="mt-3 flex flex-wrap gap-1.5 text-sm font-semibold">
          <li className="inline-flex h-8 items-center gap-1.5 rounded-full bg-secondary px-3 text-secondary-foreground">
            <CloudIcon aria-hidden className="size-4" /> {correo ? "Con cuenta" : "Sin cuenta"}
          </li>
          <li className="inline-flex h-8 items-center rounded-full px-3 text-muted-foreground ring-1 ring-border">{MONEDAS[moneda].nombre}</li>
        </ul>
        <dl className="mt-5 grid grid-cols-3 divide-x text-center">
          {cifras.map(([n, l]) => (
            <div key={l} className="flex flex-col-reverse px-1">
              <dt className="text-xs text-muted-foreground">{l}</dt>
              <dd className="font-heading text-2xl font-bold tracking-tight tabular-nums">{n}</dd>
            </div>
          ))}
        </dl>
        <Button size="lg" className="mt-5 w-full" onClick={onEditar}>
          <PencilIcon /> {nombre ? "Editar perfil" : "Completar perfil"}
        </Button>
      </div>
    </section>
  )
}

/** Un grupo de ajustes: título pequeño y una tarjeta con filas separadas por líneas. */
function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  const id = React.useId()
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-2 px-2 text-sm font-medium text-muted-foreground">
        {titulo}
      </h2>
      <ul className="surface-solid divide-y overflow-hidden rounded-[26px]">{children}</ul>
    </section>
  )
}

const FILA =
  "flex min-h-14 w-full items-center gap-3.5 px-5 py-3 text-left text-[15px] font-medium transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted"

/** Fila: icono, texto, valor actual y flecha. Abre una hoja o lleva a otra página. */
function Fila({
  icon: Icon,
  label,
  value,
  peligro,
  onClick,
  href,
}: {
  icon: LucideIcon
  label: string
  value?: string
  peligro?: boolean
  onClick?: () => void
  href?: string
}) {
  const contenido = (
    <>
      <Icon aria-hidden className={cn("size-5 shrink-0", peligro ? "text-destructive" : "text-primary")} strokeWidth={1.9} />
      <span className={cn("min-w-0 flex-1", peligro && "text-destructive")}>{label}</span>
      {value ? <span className="max-w-[45%] truncate text-sm font-normal text-muted-foreground">{value}</span> : null}
      <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
    </>
  )
  return (
    <li>
      {href ? (
        <a href={href} className={FILA}>
          {contenido}
        </a>
      ) : (
        <button type="button" onClick={onClick} className={FILA}>
          {contenido}
        </button>
      )}
    </li>
  )
}

/** Fila con interruptor (se guarda al momento). */
function Interruptor({
  icon: Icon,
  label,
  checked,
  onChange,
}: {
  icon: LucideIcon
  label: string
  checked: boolean
  onChange: (el: Element | null) => void
}) {
  const ref = React.useRef<HTMLElement>(null)
  return (
    <li>
      <Label className={cn(FILA, "cursor-pointer")}>
        <Icon aria-hidden className="size-5 shrink-0 text-primary" strokeWidth={1.9} />
        <span className="min-w-0 flex-1">{label}</span>
        <Switch ref={ref} checked={checked} onCheckedChange={() => onChange(ref.current)} />
      </Label>
    </li>
  )
}

function Nombre({ nombre, onGuardar }: { nombre: string; onGuardar: (n: string) => void }) {
  const [v, setV] = React.useState(nombre)
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        onGuardar(v)
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="pf-nombre">Tu nombre</Label>
        <Input id="pf-nombre" autoComplete="given-name" placeholder="¿Cómo te llamas?" maxLength={30} value={v} onChange={(e) => setV(e.target.value)} />
      </div>
      <Button type="submit" size="lg" disabled={v.trim() === nombre}>
        Guardar cambios
      </Button>
    </form>
  )
}

function Saldo({ valor, onGuardar }: { valor: string; onGuardar: (raw: string) => void }) {
  const [v, setV] = React.useState(valor)
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        onGuardar(v)
      }}
    >
      <div className="flex items-center gap-3">
        <Input
          aria-label="Saldo inicial"
          inputMode="decimal"
          autoComplete="off"
          value={v}
          onChange={(e) => setV(e.target.value)}
          onFocus={(e) => e.target.select()}
          className="h-16 font-heading text-3xl font-bold tabular-nums md:text-3xl"
        />
        <span className="text-xl text-muted-foreground">{sim()}</span>
      </div>
      <Button type="submit" size="lg" disabled={v === valor}>
        Guardar cambios
      </Button>
    </form>
  )
}

function Fijos({
  data,
  onNew,
  onEdit,
  onToggle,
}: {
  data: FinanceData
  onNew: () => void
  onEdit: (r: Recurring) => void
  onToggle: (id: string, on: boolean) => void
}) {
  const { recs, cats } = data.settings
  const cm = catMap(cats)
  return (
    <>
      {recs.length ? (
        <ul className="divide-y overflow-hidden rounded-[22px] ring-1 ring-border">
          {recs.map((r) => (
            <li key={r.id} className="flex items-center gap-3 pr-4">
              <button type="button" onClick={() => onEdit(r)} className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-3 text-left hover:bg-muted/60">
                <CatIcon id={r.cat} income={r.t === "i"} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{r.n}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {[cm[r.cat]?.n, `día ${r.dia}`].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span className="font-heading text-sm font-semibold tabular-nums">
                  {r.t === "i" ? "+" : MINUS}
                  {eur(r.c)}
                </span>
              </button>
              <Switch checked={r.on !== false} onCheckedChange={(v) => onToggle(r.id, v)} aria-label={`${r.n}: activo`} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-[22px] bg-muted/70 p-4 text-sm">
          Todavía no tienes fijos. También puedes crearlos marcando «Repetir cada mes» al añadir un movimiento.
        </p>
      )}
      <Button size="lg" onClick={onNew}>
        <PlusIcon /> Añadir fijo
      </Button>
    </>
  )
}

function Categorias({
  cats,
  onNew,
  onRename,
  onGroup,
  onDelete,
}: {
  cats: Category[]
  onNew: () => void
  onRename: (id: string, name: string) => void
  onGroup: (id: string, g: "nec" | "des") => void
  onDelete: (c: Category) => void
}) {
  const lista = (t: "g" | "i", titulo: string) => (
    <section>
      <h3 className="mb-1 text-[13px] font-medium text-muted-foreground">{titulo}</h3>
      <ul>
        {cats
          .filter((c) => c.t === t)
          .map((c) => (
            <li key={c.id} className="flex items-center gap-2 py-1.5">
              <CatName c={c} onRename={onRename} />
              {c.t === "g" ? (
                <NativeSelect
                  aria-label={`${c.n}: tipo de gasto`}
                  value={c.g === "nec" ? "nec" : "des"}
                  onChange={(v) => onGroup(c.id, v as "nec" | "des")}
                  options={[
                    { value: "nec", label: "Necesidad" },
                    { value: "des", label: "Deseo" },
                  ]}
                  className="h-10 w-32 shrink-0 px-2.5"
                />
              ) : null}
              {c.id === "otros-g" || c.id === "otros-i" ? (
                <span className="size-10 shrink-0" />
              ) : (
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => onDelete(c)}
                  aria-label={`Eliminar ${c.n}`}
                  title="Eliminar"
                >
                  <Trash2Icon />
                </Button>
              )}
            </li>
          ))}
      </ul>
    </section>
  )
  return (
    <>
      <Button size="lg" onClick={onNew}>
        <PlusIcon /> Nueva categoría
      </Button>
      {lista("g", "Gastos")}
      {lista("i", "Ingresos")}
    </>
  )
}

function CatName({ c, onRename }: { c: Category; onRename: (id: string, n: string) => void }) {
  const [v, setV] = React.useState(c.n)
  const [prev, setPrev] = React.useState(c.n)
  if (c.n !== prev) {
    setPrev(c.n)
    setV(c.n)
  }
  return (
    <Input
      aria-label="Nombre de la categoría"
      maxLength={40}
      value={v}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => {
        const n = v.trim()
        if (!n) setV(c.n)
        else if (n !== c.n) onRename(c.id, n)
      }}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
      className="h-10 min-w-0 flex-1"
    />
  )
}

function Datos({
  movs,
  enNube,
  onCSV,
  onJSON,
  onCopiar,
  onImport,
}: {
  movs: number
  enNube: boolean
  onCSV: () => void
  onJSON: () => void
  onCopiar: () => void
  onImport: (f: File) => void
}) {
  const ref = React.useRef<HTMLInputElement>(null)
  return (
    <>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button size="lg" onClick={onCSV} disabled={!movs}>
          <DownloadIcon /> Movimientos a Excel
        </Button>
        <Button size="lg" variant="secondary" onClick={onCopiar} disabled={!movs}>
          <CopyIcon /> Copiar CSV
        </Button>
        <Button size="lg" variant="outline" onClick={onJSON}>
          <FileJsonIcon /> Copia completa
        </Button>
        <Button size="lg" variant="outline" onClick={() => ref.current?.click()}>
          <UploadIcon /> Importar archivo
        </Button>
        <input
          ref={ref}
          type="file"
          hidden
          accept=".csv,.json,text/csv,application/json"
          aria-label="Importar archivo CSV o copia completa"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) onImport(f)
            e.target.value = ""
          }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {movs ? `${movs} ${movs === 1 ? "movimiento" : "movimientos"} en este dispositivo${enNube ? " y en tu cuenta" : ""}. ` : "Aún no hay movimientos que exportar. "}
        {enNube ? "" : "Para pasarlos a otro dispositivo sin crear cuenta, descarga la copia completa e impórtala allí."}
      </p>
    </>
  )
}

function Instalar({ ios }: { ios: boolean }) {
  return ios ? (
    <ol className="grid gap-3 text-[15px]">
      <li className="flex items-center gap-2">
        1. Pulsa <ShareIcon className="size-4" /> <b>Compartir</b> en Safari
      </li>
      <li className="flex items-center gap-2">
        2. Elige <SquarePlusIcon className="size-4" /> <b>Añadir a pantalla de inicio</b>
      </li>
    </ol>
  ) : (
    <p className="text-[15px]">
      Abre el menú del navegador (⋮) y pulsa <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.
    </p>
  )
}
