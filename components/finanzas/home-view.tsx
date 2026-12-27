"use client"

import * as React from "react"
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  BugIcon,
  ChartPieIcon,
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  FileTextIcon,
  PiggyBankIcon,
  TargetIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  CatIcon,
  Chip,
  HeroCard,
  ListRow,
  Meter,
  MiniBars,
  Money,
  SectionTitle,
  WEEKDAYS,
  WEEKDAY_NAMES,
  useCountUp,
} from "@/components/finanzas/kit"
import {
  CUR,
  MINUS,
  addMonths,
  balanceUpTo,
  cap,
  catMap,
  eur,
  eur0,
  eurM,
  eurS,
  hormigaStats,
  monthLabel,
  monthStats,
  pad,
  pct,
  pendingRecs,
  todayStr,
  ym,
  type FinanceData,
  type Recurring,
  type Tx,
  type TxType,
} from "@/lib/finance"
import { addDays, dayTotals, fmtH, summarize, weekStart, weekTarget } from "@/lib/work"
import { Orbi } from "@/components/finanzas/orbi"
import { cn } from "@/lib/utils"

export type HomeGo =
  | "resumen"
  | "movimientos"
  | "trabajo"
  | "nominas"
  | "hormiga"
  | "metas"
  | "presupuesto"

export function greeting() {
  const h = new Date().getHours()
  return h < 6
    ? "Buenas noches"
    : h < 13
      ? "Buenos días"
      : h < 21
        ? "Buenas tardes"
        : "Buenas noches"
}

export function HomeView({
  data,
  demo,
  onNewTx,
  onOpenTx,
  onGo,
  onClock,
  onRegisterRec,
  onRegisterAll,
  profileCard,
}: {
  data: FinanceData
  demo: boolean
  onNewTx: (t: TxType) => void
  onOpenTx: (t: Tx) => void
  onGo: (v: HomeGo) => void
  onClock: () => void
  onRegisterRec: (r: Recurring) => void
  onRegisterAll: (rs: Recurring[]) => void
  profileCard?: { onStart: () => void; onDismiss: () => void }
}) {
  const cur = CUR()
  const today = todayStr()
  const dayN = +today.slice(8)
  const txs = data.months[cur] || []
  const st = monthStats(txs)
  const total = balanceUpTo(data.months, data.settings.saldoInicial, cur)
  const cm = catMap(data.settings.cats)

  // Gasto hasta hoy frente al mismo día del mes pasado.
  const prevM = addMonths(cur, -1)
  const prevSameDay = (data.months[prevM] || [])
    .filter((t) => t.t === "g" && +t.d.slice(8) <= dayN)
    .reduce((a, t) => a + t.c, 0)
  const vsPrev = prevSameDay ? (st.exp - prevSameDay) / prevSameDay : null

  // Últimos 7 días.
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  const spentByDay: Record<string, number> = {}
  for (const d of week)
    spentByDay[d] = (data.months[ym(d)] || [])
      .filter((t) => t.d === d && t.t === "g")
      .reduce((a, t) => a + t.c, 0)
  const weekTotal = week.reduce((a, d) => a + spentByDay[d], 0)
  const maxDay = week.reduce(
    (a, d) => (spentByDay[d] > spentByDay[a] ? d : a),
    week[0]
  )
  const wdOf = (d: string) => {
    const [y, m, dd] = d.split("-").map(Number)
    return (new Date(y, m - 1, dd).getDay() + 6) % 7
  }

  // Trabajo.
  const map = dayTotals(data.work.shifts, data.work.cfg)
  const ws = weekStart(today)
  const weekDays = Array.from(
    { length: 7 },
    (_, i) => map[addDays(ws, i)]
  ).filter(Boolean)
  const wk = summarize(weekDays, data.work.cfg)
  const target = weekTarget(ws, data.work.cfg)
  const clockedToday = !!map[today]

  const hs = hormigaStats(data, cur)
  const pend = [...pendingRecs(data.settings.recs, txs)].sort((x, y) => x.dia - y.dia)
  const saved = data.goals.reduce((a, g) => a + Math.max(0, g.ah), 0)
  const ahorroMes = data.settings.perfil?.ahorroMes || 0
  // Personalización: lo que eligió en «¿Qué te interesa?».
  const intereses = data.settings.perfil?.intereses || []
  const cobro = data.settings.perfil?.cobro
  const works =
    !intereses.length ||
    intereses.includes("horas") ||
    cobro === "fija" ||
    cobro === "horas"
  const SHORTCUTS: { k: string; label: string; Icon: LucideIcon; fn: () => void }[] = [
    {
      k: "horas",
      label: clockedToday ? "Fichado" : "Fichar",
      Icon: ClockIcon,
      fn: clockedToday ? () => onGo("trabajo") : onClock,
    },
    { k: "nominas", label: "Nóminas", Icon: FileTextIcon, fn: () => onGo("nominas") },
    { k: "hormiga", label: "Hormiga", Icon: BugIcon, fn: () => onGo("hormiga") },
    { k: "ahorro", label: "Ahorro", Icon: PiggyBankIcon, fn: () => onGo("metas") },
    { k: "presupuesto", label: "Límites", Icon: TargetIcon, fn: () => onGo("presupuesto") },
    { k: "gastos", label: "Análisis", Icon: ChartPieIcon, fn: () => onGo("resumen") },
  ]
  // Dos accesos: los primeros de sus intereses o, si no eligió, fichar y nóminas.
  const shortcuts = [
    ...intereses.flatMap((i) => SHORTCUTS.filter((x) => x.k === i)),
    ...SHORTCUTS.filter((x) => !(intereses as string[]).includes(x.k) && (x.k !== "horas" || works)),
  ].slice(0, 2)
  const ahorrado = Math.max(0, st.bal)
  const shownTotal = useCountUp(total)

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start lg:gap-6">
      <div className="stagger grid min-w-0 grid-cols-1 gap-4">
        <HeroCard
          data-tour="saldo"
          aria-label="Saldo"
          label="Saldo total"
          amount={eurM(shownTotal)}
          action={
            <Button size="sm" onClick={() => onGo("resumen")}>
              {cap(monthLabel(cur))} <ChevronRightIcon />
            </Button>
          }
          moreLabel="Ver tu semana"
          moreTour="gasto7"
          more={
            <div className="grid gap-3">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-semibold">Últimos 7 días</p>
                <Money text={eur(weekTotal)} className="font-bold" />
              </div>
              <MiniBars
                height={110}
                data={week.map((d) => ({
                  key: d,
                  label: WEEKDAYS[wdOf(d)],
                  value: spentByDay[d],
                  display: eur(spentByDay[d]),
                  highlight: weekTotal > 0 && d === maxDay,
                }))}
              />
              <p className="text-xs text-muted-foreground">
                {weekTotal > 0 ? `El día que más gastaste fue el ${WEEKDAY_NAMES[wdOf(maxDay)]}.` : "Sin gastos esta semana."}
                {vsPrev != null && isFinite(vsPrev)
                  ? ` Este mes llevas un ${pct(Math.abs(vsPrev))} ${vsPrev <= 0 ? "menos" : "más"} que el mes pasado a estas alturas.`
                  : ""}
              </p>
            </div>
          }
        >
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            {txs.length ? (
              <Chip tone={st.bal >= 0 ? "good" : "bad"}>{eurS(st.bal)} este mes</Chip>
            ) : (
              <span className="text-sm text-muted-foreground">Aún sin movimientos este mes</span>
            )}
            {txs.length ? (
              <p className="flex gap-3 text-sm font-medium text-muted-foreground tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <ArrowDownLeftIcon className="size-4 text-pos" aria-label="Ingresos" /> {eur0(st.inc)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <ArrowUpRightIcon className="size-4 text-out" aria-label="Gastos" /> {eur0(st.exp)}
                </span>
              </p>
            ) : null}
          </div>
        </HeroCard>

        {/* Apuntar y accesos */}
        <nav aria-label="Accesos rápidos" className="grid grid-cols-2 gap-2.5">
          <div data-tour="botones" className="grid grid-cols-2 gap-2.5">
            <ActionTile label="Gasto" Icon={ArrowUpRightIcon} tone="bg-hero text-hero-foreground glow-primary" onClick={() => onNewTx("g")} />
            <ActionTile label="Ingreso" Icon={ArrowDownLeftIcon} tone="bg-pos/14 text-pos" onClick={() => onNewTx("i")} />
          </div>
          <div data-tour="accesos" className="grid grid-cols-2 gap-2.5">
            {shortcuts.map((x, i) => (
              <ActionTile
                key={x.k}
                label={x.label}
                Icon={x.Icon}
                tone={i === 0 ? "bg-gold-soft text-gold-ink" : "bg-muted text-foreground"}
                onClick={x.fn}
              />
            ))}
          </div>
        </nav>

        {profileCard ? (
          <section className="surface relative flex items-center gap-3 rounded-[26px] p-4 pr-10">
            <Orbi mood="wave" className="w-14 shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold">Hazla tuya</p>
              <p className="text-sm text-muted-foreground">Dime qué te interesa y lo pongo delante.</p>
              <Button size="sm" className="mt-2" onClick={profileCard.onStart}>
                Empezar
              </Button>
            </div>
            <button
              type="button"
              aria-label="Ocultar esta tarjeta"
              onClick={profileCard.onDismiss}
              className="absolute top-3 right-3 grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <XIcon className="size-4" />
            </button>
          </section>
        ) : null}

        {/* Trabajo (solo si trabaja o le interesan las horas) */}
        {works ? (
          <section data-tour="trabajo" aria-label="Trabajo esta semana" className="surface grid gap-3 rounded-[26px] p-4">
            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={() => onGo("trabajo")} className="min-w-0 text-left">
                <span className="block text-[13px] font-medium text-muted-foreground">Trabajo esta semana</span>
                <span className="font-heading text-2xl font-bold tracking-tight tabular-nums">
                  {fmtH(wk.min)} <span className="text-sm font-medium tracking-normal text-muted-foreground">de {fmtH(target)}</span>
                </span>
              </button>
              <Button size="sm" variant={clockedToday ? "secondary" : "default"} onClick={clockedToday ? () => onGo("trabajo") : onClock}>
                <ClockIcon /> {clockedToday ? "Ver" : "Fichar hoy"}
              </Button>
            </div>
            <Meter value={target ? wk.min / target : 0} label="Horas de la semana" />
          </section>
        ) : null}

        <div className="grid grid-cols-2 gap-2.5">
          <TileButton
            tour="hormiga"
            Icon={BugIcon}
            label="Gastos hormiga"
            value={eur(hs.total)}
            sub={`${eur0(hs.year)} al año`}
            onClick={() => onGo("hormiga")}
          />
          {ahorroMes ? (
            <TileButton
              Icon={PiggyBankIcon}
              label="Ahorro del mes"
              value={eur(ahorrado)}
              sub={ahorrado >= ahorroMes ? "¡Objetivo conseguido!" : `de ${eur(ahorroMes)}`}
              meter={ahorrado / ahorroMes}
              onClick={() => onGo("metas")}
            />
          ) : (
            <TileButton
              Icon={PiggyBankIcon}
              label="Ahorrado"
              value={eur(saved)}
              sub={`${data.goals.length} ${data.goals.length === 1 ? "meta" : "metas"}`}
              onClick={() => onGo("metas")}
            />
          )}
        </div>
      </div>

      <div className="stagger grid min-w-0 grid-cols-1 gap-5">
        {pend.length ? (
          <section>
            <SectionTitle
              action={
                pend.length > 1 ? (
                  <Button size="sm" variant="secondary" onClick={() => onRegisterAll(pend)}>
                    Apuntar todos
                  </Button>
                ) : null
              }
            >
              Próximos pagos
            </SectionTitle>
            <ul className="grid grid-cols-1 gap-2.5">
              {pend.slice(0, 4).map((r) => (
                <li key={r.id} className="surface rounded-[22px]">
                  <ListRow
                    icon={<CatIcon id={r.cat} income={r.t === "i"} />}
                    title={r.n}
                    badge={<DueBadge dia={r.dia} today={dayN} />}
                    sub={`${cm[r.cat]?.n || "Fijo"} · día ${r.dia}`}
                    amount={(r.t === "i" ? "+" : MINUS) + eur(r.c)}
                    amountClass={r.t === "i" ? "text-pos" : undefined}
                    right={
                      <Button size="icon" variant="secondary" aria-label={`Apuntar ${r.n}`} title="Apuntar" onClick={() => onRegisterRec(r)}>
                        <CheckIcon strokeWidth={2.4} />
                      </Button>
                    }
                  />
                </li>
              ))}
            </ul>
            {pend.length > 4 ? (
              <button type="button" onClick={() => onGo("resumen")} className="mt-3 px-1 text-sm font-medium text-primary">
                Y {pend.length - 4} más en Análisis
              </button>
            ) : null}
          </section>
        ) : null}

        <section>
          <SectionTitle
            action={
              txs.length ? (
                <Button size="sm" variant="secondary" onClick={() => onGo("movimientos")}>
                  Ver todo <ChevronRightIcon />
                </Button>
              ) : null
            }
          >
            Últimos movimientos
          </SectionTitle>
          {txs.length ? (
            <ul className="grid grid-cols-1 gap-2.5">
              {txs.slice(0, 5).map((t) => (
                <li key={t.id} className="surface overflow-hidden rounded-[22px]">
                  <ListRow
                    onClick={() => onOpenTx(t)}
                    icon={<CatIcon id={t.cat} income={t.t === "i"} />}
                    title={t.n || cm[t.cat]?.n || "Movimiento"}
                    sub={`${cap(relDay(t.d, today))} · ${cm[t.cat]?.n || "Sin categoría"}`}
                    amount={(t.t === "i" ? "+" : MINUS) + eur(t.c)}
                    amountClass={t.t === "i" ? "text-pos" : undefined}
                    className="pr-4"
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="surface grid justify-items-center gap-3 rounded-[26px] px-6 py-8 text-center">
              <p className="text-sm text-muted-foreground">
                {demo ? "" : "Aún no hay nada apuntado este mes. Empieza por tu nómina o tu último café."}
              </p>
              <Button onClick={() => onNewTx("g")}>Añadir movimiento</Button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function ActionTile({ label, Icon, tone, onClick }: { label: string; Icon: LucideIcon; tone: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="surface grid justify-items-center gap-2 rounded-[22px] px-1 py-3.5 text-[13px] font-semibold transition-transform active:scale-[0.96]"
    >
      <span className={cn("grid size-10 place-items-center rounded-full", tone)}>
        <Icon className="size-5" strokeWidth={2.1} />
      </span>
      {label}
    </button>
  )
}

function TileButton({
  Icon,
  label,
  value,
  sub,
  meter,
  tour,
  onClick,
}: {
  Icon: LucideIcon
  label: string
  value: string
  sub: string
  meter?: number
  tour?: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      data-tour={tour}
      onClick={onClick}
      className="surface grid min-w-0 content-start gap-1 rounded-[22px] p-4 text-left transition-transform active:scale-[0.98]"
    >
      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Icon className="size-4 shrink-0" strokeWidth={1.9} /> {label}
      </span>
      <Money text={value} className="font-heading text-2xl font-bold tracking-tight" />
      {meter != null ? <Meter value={meter} tone={meter >= 1 ? "good" : "primary"} label={label} className="my-1 h-1.5" /> : null}
      <span className="text-xs text-muted-foreground">{sub}</span>
    </button>
  )
}

/** Cuánto falta para un pago fijo del mes. */
function DueBadge({ dia, today }: { dia: number; today: number }) {
  const n = dia - today
  return (
    <span className="shrink-0 rounded-full bg-gold-soft px-2 py-0.5 text-[10.5px] font-bold text-gold-ink">
      {n === 0 ? "Hoy" : n < 0 ? "Pendiente" : n === 1 ? "Mañana" : `${n} días`}
    </span>
  )
}

function relDay(d: string, today: string) {
  if (d === today) return "hoy"
  if (d === addDays(today, -1)) return "ayer"
  const [, m, dd] = d.split("-").map(Number)
  return `${dd}/${pad(m)}`
}
