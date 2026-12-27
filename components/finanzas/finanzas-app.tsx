"use client"

import * as React from "react"
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  BugIcon,
  ChartPieIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  MenuIcon,
  FileTextIcon,
  HouseIcon,
  LifeBuoyIcon,
  ListIcon,
  MoonIcon,
  PiggyBankIcon,
  PlusIcon,
  SunIcon,
  TargetIcon,
  UserRoundIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { toast } from "@/lib/notify"
import { clearPendingLogin } from "@/lib/pending-login"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  AportDialog,
  CatDialog,
  ConfirmDialog,
  GoalDialog,
  RecDialog,
  TextDialog,
  TxDialog,
  type TxSaveResult,
} from "@/components/finanzas/dialogs"
import { Avatar } from "@/components/finanzas/foto-perfil"
import { HomeView, greeting } from "@/components/finanzas/home-view"
import { HomeSkeleton } from "@/components/finanzas/app-skeleton"
import { HormigaView } from "@/components/finanzas/hormiga-view"
import { OrbeMark, OrbeWordmark } from "@/components/finanzas/logo"
import { PerfilView, type Seccion } from "@/components/finanzas/perfil-view"
import { SideMenu } from "@/components/finanzas/side-menu"
import { CloudBadge } from "@/components/finanzas/cloud-badge"
import { Onboarding, type OnboardAnswers } from "@/components/finanzas/onboarding"
import { OrbiBuddy, OrbiTour } from "@/components/finanzas/orbi-guide"
import { Splash } from "@/components/finanzas/splash"
import { LoginGate } from "@/components/finanzas/login-gate"
import { DynamicIsland } from "@/components/dynamic-island"
import { PayslipDialog, ShiftDialog, WorkCfgDialog, type PayslipSaveResult } from "@/components/finanzas/work-dialogs"
import { ScheduleDialog, WeekPlanDialog } from "@/components/finanzas/schedule-dialog"
import { DayDialog, type DayResult } from "@/components/finanzas/day-dialog"
import { WorkView } from "@/components/finanzas/work-view"
import {
  Banners,
  MetasView,
  MovView,
  PresView,
  ResumenView,
  type Filters,
} from "@/components/finanzas/views"
import { useFinance } from "@/hooks/use-finance"
import { useCloud } from "@/hooks/use-cloud"
import { useReminders } from "@/hooks/use-reminders"
import { ConflictDialog } from "@/components/finanzas/account-card"
import { orbiSay, pick } from "@/lib/orbi"
import { scrollToY, setScrollLocked } from "@/lib/scroll"
import { useThemeSwitch } from "@/lib/theme-transition"
import { usePwa } from "@/hooks/use-pwa"
import {
  CUR,
  addMonths,
  byDate,
  catMap,
  daysIn,
  eur,
  hormigaStats,
  importCSVRows,
  isHormiga,
  loadAll,
  monthLabel,
  pad,
  parseCSV,
  parseMoney,
  parsePos,
  MONEDAS,
  retenciones,
  setMoneda,
  todayStr,
  toCSV,
  txKey,
  uid,
  ym,
  type Category,
  type FinanceData,
  type Goal,
  type Moneda,
  type Payslip,
  type Perfil,
  type Recurring,
  type DayPlan,
  type Schedule,
  type Shift,
  type Tx,
  type TxType,
  type WorkCfg,
} from "@/lib/finance"
import { addDays, dayTotals, fmtMin, modoOf, monthDays, planFor, shiftMinutes, summarize, weekStart } from "@/lib/work"
import { cn } from "@/lib/utils"

const VIEWS = [
  "inicio",
  "resumen",
  "movimientos",
  "presupuesto",
  "metas",
  "hormiga",
  "trabajo",
  "nominas",
  "mas",
] as const
type View = (typeof VIEWS)[number]
const MONTH_VIEWS: View[] = ["resumen", "movimientos", "presupuesto", "hormiga", "trabajo"]
const TITLES: Record<View, string> = {
  inicio: "Inicio",
  resumen: "Análisis",
  movimientos: "Movimientos",
  presupuesto: "Presupuestos",
  metas: "Ahorro y metas",
  hormiga: "Gastos hormiga",
  trabajo: "Trabajo",
  nominas: "Trabajo",
  mas: "Perfil",
}
type Tab = "inicio" | "resumen" | "trabajo" | "movimientos" | "otro"
const tabOf = (v: View): Tab =>
  v === "inicio" ? "inicio" : v === "resumen" ? "resumen" : v === "trabajo" || v === "nominas" ? "trabajo" : v === "movimientos" ? "movimientos" : "otro"

type Sheet =
  | { kind: "tx"; tx: Tx | null; type?: TxType }
  | { kind: "goal"; goal: Goal | null }
  | { kind: "aport"; goal: Goal; sign: 1 | -1 }
  | { kind: "rec"; rec: Recurring | null }
  | { kind: "cat" }
  | { kind: "confirm"; title: string; body: React.ReactNode; yes: string; danger?: boolean; onYes: () => void }
  | { kind: "text"; title: string; text: string }
  | { kind: "add" }
  | { kind: "shift"; shift: Shift | null; date: string }
  | { kind: "payslip"; payslip: Payslip | null }
  | { kind: "workcfg" }
  | { kind: "schedule" }
  | { kind: "weekplan"; week?: string }
  | { kind: "day"; date: string; fichar?: boolean }
  | null

/** Clave de «lo hago luego» del formulario. Versión 2: incluye la pregunta de intereses. */
const OB_KEY = "orbe.onboard2"
/** Perfil completo: formulario hecho y con intereses elegidos. */
const profileComplete = (p?: Perfil) => !!p?.done && !!p.intereses?.length

/* ---------- operaciones sobre un borrador ---------- */
function upsertTx(d: FinanceData, nt: Tx, oldM: string | null) {
  if (oldM) d.months[oldM] = (d.months[oldM] || []).filter((t) => t.id !== nt.id)
  const m = ym(nt.d)
  const arr = (d.months[m] || []).filter((t) => t.id !== nt.id)
  arr.push(nt)
  arr.sort(byDate)
  d.months[m] = arr
  for (const k of Object.keys(d.months)) if (!d.months[k].length) delete d.months[k]
}
function recTx(rec: Recurring, m: string): Tx {
  const day = Math.min(rec.dia || 1, daysIn(m))
  return { id: uid(), k: Date.now(), d: `${m}-${pad(day)}`, t: rec.t, c: rec.c, cat: rec.cat, n: rec.n, rec: rec.id }
}
function insertCat(d: FinanceData, c: Category) {
  const at = d.settings.cats.findIndex((x) => x.id === (c.t === "g" ? "otros-g" : "otros-i"))
  d.settings.cats.splice(at < 0 ? d.settings.cats.length : at, 0, c)
}

async function downloadFile(filename: string, text: string, onFallback: () => void) {
  try {
    const type = /\.json$/i.test(filename) ? "application/json" : "text/csv"
    const url = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" }))
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.success("Archivo descargado")
  } catch {
    try {
      await navigator.clipboard.writeText(text)
      toast("No se pudo descargar; lo he copiado al portapapeles.")
    } catch {
      onFallback()
    }
  }
}

export function FinanzasApp() {
  const store = useFinance()
  const pwa = usePwa()
  const cloud = useCloud(store)
  const reminders = useReminders(store.real, store.showingDemo)
  const { real, view: D, showingDemo, loaded, mode, update } = store
  // Todos los importes se formatean con la moneda que eligió el usuario (también los de ejemplo).
  setMoneda(real.settings.moneda)
  const [view, setView] = React.useState<View>("inicio")
  const [month, setMonth] = React.useState(CUR)
  const [filters, setFilters] = React.useState<Filters>({ q: "", t: "all", cat: "all", all: false })
  const [sheet, setSheet] = React.useState<Sheet>(null)
  const [sheetKey, setSheetKey] = React.useState(0)
  /** Ajuste abierto en Perfil. */
  const [seccion, setSeccion] = React.useState<Seccion | null>(null)
  const [last, setLast] = React.useState<{ type: TxType; cat: Partial<Record<TxType, string>> }>({ type: "g", cat: {} })
  const [tour, setTour] = React.useState(false)
  const [menu, setMenu] = React.useState(false)
  const [buddyOn, setBuddyOn] = React.useState(true)
  const [onboard, setOnboard] = React.useState(false)
  /*
   * Pantalla de entrada: sin sesión, la app queda detrás hasta elegir «con cuenta» o «sin cuenta».
   * «sin cuenta» se recuerda en este dispositivo; al cerrar sesión se olvida y vuelve a salir.
   */
  const [localChoice, setLocalChoice] = React.useState<boolean | null>(null)
  React.useEffect(() => {
    let v = false
    try {
      v = localStorage.getItem("orbe.cuenta") === "local"
    } catch {}
    // Solo se sabe en el navegador.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocalChoice(v)
  }, [])
  const hadUser = React.useRef(false)
  React.useEffect(() => {
    if (cloud.user) hadUser.current = true
    else if (hadUser.current) {
      // Acaba de cerrar sesión (o borrar la cuenta): vuelve a la pantalla de entrada.
      hadUser.current = false
      try {
        localStorage.removeItem("orbe.cuenta")
      } catch {}
      setLocalChoice(false)
      setSeccion(null)
      setOnboard(false)
      setTour(false)
    }
  }, [cloud.user])
  const gate = loaded && cloud.enabled && localChoice === false && !cloud.user
  const gateSeen = React.useRef(false)
  React.useEffect(() => {
    if (gate) gateSeen.current = true
  }, [gate])
  const continueLocal = () => {
    try {
      localStorage.setItem("orbe.cuenta", "local")
    } catch {}
    setLocalChoice(true)
  }
  /** El formulario se abre solo para la pregunta de la cuenta. */
  const [obAccount, setObAccount] = React.useState(false)
  const [obKey, setObKey] = React.useState(0)
  /** «later»: lo dejó para luego · «hidden»: cerró también la tarjeta de Inicio. */
  const [obPref, setObPref] = React.useState<string | null>(null)
  const firstRun = React.useRef(true)

  /* Al abrir: primero el formulario de bienvenida, después el tutorial (una sola vez cada uno). */
  React.useEffect(() => {
    if (!loaded || !cloud.authReady || firstRun.current === false || gate || localChoice === null) return
    let tourDone = true,
      local = false,
      pref: string | null = null
    try {
      local = localStorage.getItem("orbe.cuenta") === "local"
      if (cloud.user) clearPendingLogin()
      tourDone = localStorage.getItem("orbe.tour") === "done"
      pref = localStorage.getItem(OB_KEY)
      // Preferencias guardadas en este dispositivo.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBuddyOn(localStorage.getItem("orbe.buddy") !== "off")
      setObPref(pref)
    } catch {}
    const needsProfile = !profileComplete(real.settings.perfil) && !pref
    // La cuenta ya se eligió en la pantalla de entrada; aquí solo el perfil y el tutorial.
    void local
    const needsAccount = false
    if (!needsProfile && tourDone) return
    const t = setTimeout(() => {
      firstRun.current = false
      if (location.hash && location.hash !== "#inicio") location.hash = "inicio"
      if (needsProfile || needsAccount) {
        setObAccount(!needsProfile)
        setObKey((k) => k + 1)
        setOnboard(true)
      } else setTour(true)
    }, gateSeen.current ? 500 : 2900)
    return () => clearTimeout(t)
    // Solo una vez, cuando ya están cargados los datos (y tras la pantalla de entrada).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, cloud.authReady, gate, localChoice])
  const savePref = (v: string) => {
    setObPref(v)
    try {
      localStorage.setItem(OB_KEY, v)
    } catch {}
  }
  const openOnboarding = () => {
    setObAccount(false)
    setObKey((k) => k + 1)
    setOnboard(true)
  }
  const toggleBuddy = (on: boolean) => {
    setBuddyOn(on)
    try {
      localStorage.setItem("orbe.buddy", on ? "on" : "off")
    } catch {}
  }
  const onboardLater = () => {
    setOnboard(false)
    if (obAccount) return
    if (!profileComplete(real.settings.perfil)) savePref("later")
    setTimeout(() => orbiSay("¡Sin problema! Cuando quieras personalizamos Orbe desde la tarjeta de Inicio o desde tu perfil.", "happy"), 450)
  }
  const onboardFinish = (a: OnboardAnswers, withTour: boolean) => {
    const works = a.cobro === "fija" || a.cobro === "horas"
    update((d) => {
      d.hasSettings = true
      d.settings.started = true
      if (a.nombre) d.settings.nombre = a.nombre
      d.settings.perfil = {
        ...d.settings.perfil,
        done: true,
        cobro: a.cobro ?? d.settings.perfil?.cobro,
        neto: a.neto ?? d.settings.perfil?.neto,
        diaCobro: a.diaCobro ?? d.settings.perfil?.diaCobro,
        objetivo: a.objetivo ?? d.settings.perfil?.objetivo,
        ahorroMes: a.ahorroMes ?? d.settings.perfil?.ahorroMes,
        ...(a.intereses.length ? { intereses: a.intereses } : {}),
      }
      // Recordatorio mensual de la nómina (un fijo de ingreso que se apunta con un toque).
      if (a.recordar && a.neto) {
        const rec: Recurring = {
          id: "r-nomina",
          n: "Nómina",
          t: "i",
          c: a.neto,
          cat: d.settings.cats.some((c) => c.id === "nomina") ? "nomina" : "otros-i",
          dia: a.diaCobro || 1,
          on: true,
        }
        const i = d.settings.recs.findIndex((r) => r.id === rec.id)
        if (i >= 0) d.settings.recs[i] = rec
        else d.settings.recs.push(rec)
      }
      const cfg = d.work.cfg
      if (a.precioHora) cfg.precioHora = a.precioHora
      if (a.precioExtra) cfg.precioExtra = a.precioExtra
      else if (a.precioHora && !cfg.precioExtra) cfg.precioExtra = a.precioHora
      if (works) {
        if (a.horasDia) {
          cfg.horasDia = a.horasDia
          cfg.horasSemana = Math.round(a.horasDia * 5 * 10) / 10
        }
        if (a.ini) cfg.ini = a.ini
        if (a.fin) cfg.fin = a.fin
      }
      // El saldo de hoy pasa a ser el real: se ajusta el saldo inicial.
      if (a.saldo != null) {
        const movs = Object.values(d.months)
          .flat()
          .filter((t) => t.d <= todayStr())
          .reduce((acc, t) => acc + (t.t === "i" ? t.c : -t.c), 0)
        d.settings.saldoInicial = a.saldo - movs
      }
      if (a.objetivo === "ahorrar" && a.metaNombre && a.metaObj)
        d.goals.push({ id: "g" + uid(), n: a.metaNombre, obj: a.metaObj, ah: 0 })
      if (a.objetivo === "emergencia" && !d.goals.some((g) => /emergencia/i.test(g.n)))
        d.goals.push({ id: "g" + uid(), n: "Fondo de emergencia", obj: a.neto ? a.neto * 3 : 300000, ah: 0 })
    })
    savePref("done")
    setOnboard(false)
    if (withTour) startTour()
    else setTimeout(() => orbiSay(a.nombre ? `¡Todo listo, ${a.nombre}! Tócame cuando quieras un consejo.` : "¡Todo listo! Tócame cuando quieras un consejo.", "wave"), 450)
  }
  /** Ir a Perfil con un ajuste ya abierto. */
  const goSection = (x: Seccion) => {
    go("mas")
    setSeccion(x)
  }
  const startTour = () => {
    setView("inicio")
    if (location.hash !== "#inicio") location.hash = "inicio"
    scrollToY(0, true)
    setTimeout(() => setTour(true), 250)
  }

  const open = (s: NonNullable<Sheet>) => {
    setSheetKey((k) => k + 1)
    setSheet(s)
  }
  const close = () => setSheet(null)
  // Sin smooth scroll de fondo mientras hay un diálogo abierto.
  React.useEffect(() => {
    setScrollLocked(!!sheet || !!seccion || tour || onboard || gate)
  }, [sheet, seccion, tour, onboard, gate])

  /* Navegación con #hash para que el botón atrás del móvil funcione. */
  React.useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1)
      if (h === "nuevo-gasto") {
        history.replaceState(null, "", "#inicio")
        setView("inicio")
        setSheetKey((k) => k + 1)
        setSheet({ kind: "tx", tx: null, type: "g" })
        return
      }
      // Atrás del móvil: también cierra el ajuste abierto.
      if (h !== "mas") setSeccion(null)
      // «Ajustes» vive ahora dentro de Perfil: los enlaces antiguos siguen funcionando.
      if (h === "ajustes") {
        history.replaceState(null, "", "#mas")
        setView("mas")
      } else if (VIEWS.includes(h as View)) setView(h as View)
      else if (!h) setView("inicio")
    }
    read()
    window.addEventListener("hashchange", read)
    return () => window.removeEventListener("hashchange", read)
  }, [])
  const go = (v: View) => {
    setSeccion(null)
    setView(v)
    scrollToY(0, true)
    if (location.hash !== "#" + v) location.hash = v
  }

  const guardDemo = () => {
    if (!showingDemo) return false
    toast("Es un ejemplo. Añade algo tuyo o pulsa «Empezar desde cero».")
    return true
  }
  const startFresh = () => {
    update((d) => {
      d.settings.started = true
      d.hasSettings = true
    })
  }

  const defaultDate = () => {
    const cur = CUR()
    if (view === "inicio" || month === cur) return todayStr()
    return month < cur ? `${month}-${pad(daysIn(month))}` : `${month}-01`
  }

  /* ---------- movimientos ---------- */
  const saveTx = ({ tx, oldMonth, newRec }: TxSaveResult) => {
    update((d) => {
      if (newRec) {
        d.settings.recs.push(newRec)
        d.hasSettings = true
      }
      upsertTx(d, tx, oldMonth)
    })
    setLast((l) => ({ type: tx.t, cat: { ...l.cat, [tx.t]: tx.cat } }))
    close()
    const where = ym(tx.d) === CUR() || ym(tx.d) === month ? "" : ` en ${monthLabel(ym(tx.d))}`
    const isNew = !oldMonth
    let said = false
    if (isNew && tx.t === "i")
      said = orbiSay(pick([`¡Dinero dentro! +${eur(tx.c)}${where} 💸`, `¡Eso es! ${eur(tx.c)} más en la cuenta.`, `+${eur(tx.c)}. Mi anillo brilla más que nunca ✨`]), "happy")
    else if (isNew && isHormiga(tx, catMap(real.settings.cats), real.settings.hormigaMax)) {
      const hs = hormigaStats({ ...real, months: { ...real.months, [ym(tx.d)]: [...(real.months[ym(tx.d)] || []), tx] } }, ym(tx.d))
      said = orbiSay(`¡Una hormiga! 🐜 Este mes ya suman ${eur(hs.total)} en ${hs.count} gastitos.`, "wow")
    } else if (isNew)
      said = orbiSay(pick([`Apuntado${where}. ¡Así me gusta!`, `Gasto guardado${where}. Nada se me escapa 👀`, `Hecho${where}. Cuentas claras, ahorro feliz.`]), "idle")
    if (!said) toast.success(where ? `Guardado${where}` : "Guardado")
  }
  const deleteTx = (tx: Tx) => {
    update((d) => {
      const m = ym(tx.d)
      d.months[m] = (d.months[m] || []).filter((t) => t.id !== tx.id)
      if (!d.months[m].length) delete d.months[m]
    })
    close()
    toast("Movimiento eliminado")
  }
  const registerRecs = (rs: Recurring[], m: string) => {
    if (guardDemo()) return
    update((d) => {
      for (const r of rs) upsertTx(d, recTx(r, m), null)
    })
    const msg = rs.length === 1 ? `${rs[0].n} apuntado` : `${rs.length} fijos apuntados`
    if (!orbiSay(`${msg}. Tus fijos, al día ✔`, "happy")) toast.success(msg)
  }
  const setBudget = (catId: string, raw: string) => {
    const v = raw.trim() ? parsePos(raw) : 0
    if (v == null) return toast.error("Escribe un importe válido, por ejemplo 150.")
    update((d) => {
      d.hasSettings = true
      if (v) d.settings.budgets[catId] = v
      else delete d.settings.budgets[catId]
    })
  }
  const setSaldo = (raw: string) => {
    const v = raw.trim() ? parseMoney(raw) : 0
    if (v == null) return toast.error("Escribe un importe válido, por ejemplo 850 o -120.")
    update((d) => {
      d.hasSettings = true
      d.settings.saldoInicial = v
    })
    toast.success("Saldo inicial guardado")
  }

  /* ---------- metas ---------- */
  const saveGoal = (g: Goal) => {
    update((d) => {
      const i = d.goals.findIndex((x) => x.id === g.id)
      if (i >= 0) d.goals[i] = g
      else d.goals.push(g)
    })
    close()
    toast.success("Meta guardada")
  }
  const deleteGoal = (g: Goal) => {
    update((d) => {
      d.goals = d.goals.filter((x) => x.id !== g.id)
      d.aportes = d.aportes.filter((a) => a.goal !== g.id)
    })
    close()
    toast("Meta eliminada")
  }
  const aport = (g: Goal, sign: 1 | -1, c: number) => {
    update((d) => {
      const x = d.goals.find((y) => y.id === g.id)
      if (x) x.ah += sign * c
      // Historial de aportaciones (también se guarda en la nube).
      d.aportes.push({ id: "a" + uid(), goal: g.id, d: todayStr(), c: sign * c })
    })
    close()
    const after = g.ah + sign * c
    const said =
      sign > 0
        ? after >= g.obj && g.ah < g.obj
          ? orbiSay(`¡Meta «${g.n}» conseguida! 🎉 Estoy dando vueltas de alegría.`, "wow")
          : orbiSay(`+${eur(c)} para «${g.n}». Ya vas por el ${Math.round((after / g.obj) * 100)} %. ¡Sigue así!`, "happy")
        : orbiSay(`Has retirado ${eur(c)} de «${g.n}». No pasa nada, a veces toca.`, "think")
    if (!said) toast.success(sign > 0 ? `Has apartado ${eur(c)}` : `Has retirado ${eur(c)}`)
  }

  /* ---------- fijos y categorías ---------- */
  const saveRec = (r: Recurring) => {
    update((d) => {
      d.hasSettings = true
      const i = d.settings.recs.findIndex((x) => x.id === r.id)
      if (i >= 0) d.settings.recs[i] = r
      else d.settings.recs.push(r)
    })
    close()
    toast.success("Fijo guardado")
  }
  const deleteRec = (r: Recurring) => {
    update((d) => {
      d.settings.recs = d.settings.recs.filter((x) => x.id !== r.id)
    })
    close()
    toast("Fijo eliminado. Los movimientos ya apuntados se quedan.")
  }
  const toggleRec = (id: string, on: boolean) =>
    update((d) => {
      const r = d.settings.recs.find((x) => x.id === id)
      if (r) r.on = on
    })
  const saveCat = (c: Category) => {
    update((d) => {
      d.hasSettings = true
      insertCat(d, c)
    })
    close()
    toast.success("Categoría creada")
  }
  const renameCat = (id: string, n: string) =>
    update((d) => {
      d.hasSettings = true
      const c = d.settings.cats.find((x) => x.id === id)
      if (c) c.n = n.slice(0, 40)
    })
  const groupCat = (id: string, g: "nec" | "des") =>
    update((d) => {
      d.hasSettings = true
      const c = d.settings.cats.find((x) => x.id === id)
      if (c) c.g = g
    })
  const deleteCat = (c: Category) => {
    const to = c.t === "g" ? "otros-g" : "otros-i"
    const toName = catMap(real.settings.cats)[to]?.n
    const n = Object.values(real.months)
      .flat()
      .filter((t) => t.cat === c.id).length
    open({
      kind: "confirm",
      title: `Eliminar «${c.n}»`,
      body: n ? `Tienes ${n} movimientos en esta categoría. Pasarán a «${toName}».` : "No tiene movimientos.",
      yes: "Eliminar categoría",
      danger: true,
      onYes: () => {
        update((d) => {
          for (const m of Object.keys(d.months)) d.months[m] = d.months[m].map((t) => (t.cat === c.id ? { ...t, cat: to } : t))
          d.settings.recs = d.settings.recs.map((r) => (r.cat === c.id ? { ...r, cat: to } : r))
          delete d.settings.budgets[c.id]
          d.settings.cats = d.settings.cats.filter((x) => x.id !== c.id)
        })
        close()
        toast("Categoría eliminada")
      },
    })
  }

  /* ---------- copias ---------- */
  const exportCSV = () =>
    downloadFile(`orbe-movimientos-${todayStr()}.csv`, toCSV(real.months, real.settings.cats), () =>
      open({ kind: "text", title: "Movimientos en CSV", text: toCSV(real.months, real.settings.cats) })
    )
  const backupJSON = () =>
    JSON.stringify(
      {
        app: "mis-finanzas",
        v: 2,
        exportado: new Date().toISOString(),
        settings: real.settings,
        goals: real.goals,
        months: real.months,
        work: real.work,
        payslips: real.payslips,
        aportes: real.aportes,
      },
      null,
      1
    )
  const exportJSON = () =>
    downloadFile(`orbe-copia-${todayStr()}.json`, backupJSON(), () => open({ kind: "text", title: "Copia completa", text: backupJSON() }))
  const copyCSV = () => {
    const text = toCSV(real.months, real.settings.cats)
    navigator.clipboard.writeText(text).then(
      () => toast.success("CSV copiado. Pégalo en Excel."),
      () => open({ kind: "text", title: "Movimientos en CSV", text })
    )
  }
  const importFile = (file: File) => {
    if (file.size > 5e6) return toast.error("El archivo es demasiado grande.")
    const rd = new FileReader()
    rd.onerror = () => toast.error("No he podido leer el archivo.")
    rd.onload = () => {
      const text = String(rd.result || "")
      if (/\.json$/i.test(file.name) || /^\s*\{/.test(text)) {
        let obj: Partial<FinanceData> | null = null
        try {
          obj = JSON.parse(text)
        } catch {
          return toast.error("No he podido leer ese archivo JSON.")
        }
        if (!obj || (!obj.settings && !obj.months)) return toast.error("Ese JSON no es una copia de Orbe.")
        const nM = Object.values(obj.months || {}).reduce((a, x) => a + (Array.isArray(x) ? x.length : 0), 0)
        const backup = obj
        open({
          kind: "confirm",
          title: "Restaurar copia completa",
          body: `La copia tiene ${nM} movimientos, ${(backup.goals || []).length} metas, ${(backup.payslips || []).length} nóminas y ${(backup.work?.shifts || []).length} jornadas. Sustituirá todos tus datos actuales.`,
          yes: "Sustituir mis datos",
          danger: true,
          onYes: () => {
            const loadedData = loadAll({ ...backup, hasSettings: true })
            update((d) => Object.assign(d, loadedData))
            close()
            toast.success("Copia restaurada")
          },
        })
        return
      }
      const res = importCSVRows(parseCSV(text), real.settings.cats)
      if ("error" in res) return toast.error(res.error || "No he podido leer el archivo.")
      const existing = new Set(Object.values(real.months).flat().map(txKey))
      const fresh = res.txs.filter((t) => !existing.has(txKey(t)))
      const dup = res.txs.length - fresh.length
      if (!fresh.length) return toast(dup ? "Todos esos movimientos ya estaban apuntados." : "No he encontrado movimientos en el archivo.")
      const extra = [
        dup ? `${dup} ya estaban apuntados` : "",
        res.skipped ? `${res.skipped} filas no se entendían` : "",
        res.newCats.length ? `se crearán ${res.newCats.length} categorías nuevas` : "",
      ]
        .filter(Boolean)
        .join(", ")
      open({
        kind: "confirm",
        title: "Importar movimientos",
        body: `Se añadirán ${fresh.length} movimientos${extra ? ` (${extra})` : ""}.`,
        yes: "Importar",
        onYes: () => {
          update((d) => {
            for (const c of res.newCats) insertCat(d, c)
            if (res.newCats.length) d.hasSettings = true
            for (const t of fresh) (d.months[ym(t.d)] ||= []).push(t)
            for (const m of Object.keys(d.months)) d.months[m].sort(byDate)
          })
          close()
          toast.success(`${fresh.length} movimientos importados`)
        },
      })
    }
    rd.readAsText(file)
  }
  const wipe = () =>
    open({
      kind: "confirm",
      title: "¿Borrar todos tus datos?",
      body: "Se eliminarán movimientos, metas, fijos, presupuestos, categorías, jornadas y nóminas. No se puede deshacer. Si quieres conservarlos, descarga antes una copia completa.",
      yes: "Sí, borrar todo",
      danger: true,
      onYes: () => {
        store.wipe()
        close()
        toast("Datos borrados")
      },
    })

  /* ---------- trabajo ---------- */
  const clockToday = () => {
    const cfg = real.work.cfg
    const plan = planFor(todayStr(), cfg)
    if (plan === null) {
      // Con horario por turnos y hoy libre: se abre el formulario para apuntarlo a mano.
      open({ kind: "shift", shift: null, date: todayStr() })
      orbiSay("Hoy no tenías turno según tu horario. Apúntalo y lo cuento como extra.", "think")
      return
    }
    if (plan === undefined && modoOf(cfg) === "turnos") {
      // A turnos y sin cuadrante: elige el turno de hoy con un toque.
      open({ kind: "day", date: todayStr(), fichar: true })
      return
    }
    const s: Shift = plan
      ? { id: "s" + uid(), d: todayStr(), kind: "trabajo", ini: plan.ini, fin: plan.fin, pausa: plan.pausa || 0, ...(plan.cubre ? { cubre: true } : {}) }
      : { id: "s" + uid(), d: todayStr(), kind: "trabajo", ini: cfg.ini, fin: cfg.fin, pausa: cfg.pausa }
    update((d) => {
      d.work.shifts.push(s)
    })
    toast.success(`Jornada de hoy registrada · ${fmtMin(shiftMinutes(s))}`, {
      action: { label: "Editar", onClick: () => open({ kind: "shift", shift: s, date: s.d }) },
    })
    orbiSay(pick(["¡Jornada fichada! Hoy también cuenta 💪", "Fichado. Yo llevo la cuenta de tus horas.", "¡Hecho! Otra jornada a la saca."]), "happy")
  }
  const openDay = (date: string, s: Shift | null) => {
    if (s && guardDemo()) return
    const found = s ? real.work.shifts.find((x) => x.id === s.id) || null : null
    open({ kind: "shift", shift: found, date })
  }
  const saveShift = (s: Shift) => {
    update((d) => {
      const i = d.work.shifts.findIndex((x) => x.id === s.id)
      if (i >= 0) d.work.shifts[i] = s
      else d.work.shifts.push(s)
    })
    close()
    toast.success("Jornada guardada")
  }
  const deleteShift = (s: Shift) => {
    update((d) => {
      d.work.shifts = d.work.shifts.filter((x) => x.id !== s.id)
    })
    close()
    toast("Jornada eliminada")
  }
  const saveWorkCfg = (c: WorkCfg) => {
    update((d) => {
      d.work.cfg = c
      d.hasSettings = true
    })
    close()
    toast.success("Jornada actualizada")
  }
  const saveSchedule = (sch: Schedule | undefined) => {
    update((d) => {
      d.hasSettings = true
      if (sch) d.work.cfg.schedule = sch
      else delete d.work.cfg.schedule
    })
    close()
    if (!orbiSay(sch ? "¡Horario guardado! Ahora ficho cada día con el turno que te toca." : "Horario quitado. Vuelvo a tu jornada normal.", "happy"))
      toast.success(sch ? "Horario guardado" : "Horario quitado")
  }
  /** Ficha del día: libre / trabajo / cubro y nota. Pasado o hoy = fichado; futuro = previsto. */
  const saveDay = (r: DayResult) => {
    const past = r.date <= todayStr()
    update((d) => {
      d.hasSettings = true
      const notes = { ...(d.work.notes || {}) }
      if (r.note) notes[r.date] = r.note
      else delete notes[r.date]
      if (Object.keys(notes).length) d.work.notes = notes
      else delete d.work.notes
      if (past) {
        const prev = d.work.shifts.filter((s) => s.d === r.date)
        const keep = prev.find((s) => s.kind === "trabajo") || prev[0]
        d.work.shifts = d.work.shifts.filter((s) => s.d !== r.date)
        const base = { id: keep?.id || "s" + uid(), d: r.date, n: keep?.n }
        if (r.plan) d.work.shifts.push({ ...base, kind: "trabajo", ini: r.plan.ini, fin: r.plan.fin, pausa: r.plan.pausa || 0, ...(r.plan.cubre ? { cubre: true } : {}) })
        else d.work.shifts.push({ ...base, kind: "libre", ini: "", fin: "", pausa: 0 })
      } else {
        const monday = weekStart(r.date)
        const plans = { ...(d.work.cfg.weekPlans || {}) }
        const week = plans[monday]
          ? plans[monday].map((x) => (x ? { ...x } : null))
          : Array.from({ length: 7 }, (_, i) => {
              const p = planFor(addDays(monday, i), d.work.cfg)
              return p ? { ...p } : null
            })
        const [y, m, dd] = r.date.split("-").map(Number)
        week[(new Date(y, m - 1, dd).getDay() + 6) % 7] = r.plan
        plans[monday] = week
        d.work.cfg.weekPlans = plans
      }
    })
    close()
    const msg =
      r.estado === "libre" ? "Día libre apuntado. ¡A disfrutarlo! 🌿" : r.estado === "cubre" ? "Apuntado: ese día cubres a alguien. ¡Buen compañero!" : past ? "Jornada guardada 💪" : "Turno previsto guardado."
    if (!orbiSay(msg, "happy")) toast.success(msg)
  }
  const saveWeekPlan = (monday: string, week: (DayPlan | null)[] | null) => {
    update((d) => {
      d.hasSettings = true
      const plans = { ...(d.work.cfg.weekPlans || {}) }
      if (week) plans[monday] = week
      else delete plans[monday]
      if (Object.keys(plans).length) d.work.cfg.weekPlans = plans
      else delete d.work.cfg.weekPlans
    })
    close()
    if (!orbiSay(week ? "¡Semana planificada! Ficharé cada día con el turno que pusiste." : "Semana quitada. Vuelvo a tu horario habitual.", "happy"))
      toast.success(week ? "Semana planificada" : "Planificación quitada")
  }
  /** Apunta los días pasados del mes según el horario, sin tocar los ya registrados. */
  const fillFromSchedule = () => {
    if (guardDemo()) return
    const cfg = real.work.cfg
    const today = todayStr()
    const done = new Set(real.work.shifts.map((s) => s.d))
    const add: Shift[] = []
    for (let k = 1; k <= daysIn(month); k++) {
      const d = `${month}-${pad(k)}`
      if (d > today || done.has(d)) continue
      const p = planFor(d, cfg)
      if (p) add.push({ id: "s" + uid() + k, d, kind: "trabajo", ini: p.ini, fin: p.fin, pausa: p.pausa || 0, ...(p.cubre ? { cubre: true } : {}) })
    }
    if (!add.length) return toast("No hay días pendientes de tu horario en este mes.")
    open({
      kind: "confirm",
      title: "Rellenar con mi horario",
      body: `Se apuntarán ${add.length} ${add.length === 1 ? "jornada" : "jornadas"} de ${monthLabel(month)} hasta hoy, según tu horario. Los días que ya registraste no se tocan.`,
      yes: "Rellenar",
      onYes: () => {
        update((d) => {
          d.work.shifts.push(...add)
        })
        close()
        if (!orbiSay(`¡Hecho! ${add.length} jornadas apuntadas de golpe. Revisa si algún día hiciste horas de más.`, "happy"))
          toast.success(`${add.length} jornadas apuntadas`)
      },
    })
  }
  const savePayslip = ({ p, asIncome }: PayslipSaveResult) => {
    update((d) => {
      const oldTx = p.txId ? Object.values(d.months).flat().find((t) => t.id === p.txId) : undefined
      if (asIncome) {
        const cat = d.settings.cats.some((c) => c.id === "nomina") ? "nomina" : "otros-i"
        const tx: Tx = {
          id: oldTx?.id || uid(),
          k: oldTx?.k || Date.now(),
          d: p.dPago,
          t: "i",
          c: p.neto,
          cat,
          n: `Nómina de ${monthLabel(p.m)}`,
          ps: p.id,
        }
        upsertTx(d, tx, oldTx ? ym(oldTx.d) : null)
        p.txId = tx.id
      } else {
        if (oldTx) {
          const m = ym(oldTx.d)
          d.months[m] = d.months[m].filter((t) => t.id !== oldTx.id)
          if (!d.months[m].length) delete d.months[m]
        }
        delete p.txId
      }
      const i = d.payslips.findIndex((x) => x.id === p.id)
      if (i >= 0) d.payslips[i] = p
      else d.payslips.push(p)
    })
    close()
    const rate = p.bruto && p.irpf ? ` Te retienen un ${Math.round((p.irpf / p.bruto) * 1000) / 10} % de ${retenciones().ret}.` : ""
    if (!orbiSay(`¡Nómina guardada! ${eur(p.neto)} netos.${rate}`, "happy"))
      toast.success(asIncome ? "Nómina guardada y apuntada como ingreso" : "Nómina guardada")
  }
  const deletePayslip = (p: Payslip) => {
    update((d) => {
      d.payslips = d.payslips.filter((x) => x.id !== p.id)
      if (p.txId)
        for (const m of Object.keys(d.months)) {
          d.months[m] = d.months[m].filter((t) => t.id !== p.txId)
          if (!d.months[m].length) delete d.months[m]
        }
    })
    close()
    toast("Nómina eliminada")
  }
  const openPayslip = (p: Payslip | null) => {
    if (p && guardDemo()) return
    open({ kind: "payslip", payslip: p ? real.payslips.find((x) => x.id === p.id) || null : null })
  }
  const setHormigaMax = (raw: string) => {
    const v = parsePos(raw)
    if (v == null) return toast.error("Escribe un importe válido, por ejemplo 10.")
    update((d) => {
      d.hasSettings = true
      d.settings.hormigaMax = v
    })
    toast.success(`Gastos hormiga: hasta ${eur(v)}`)
  }
  const cambiarMoneda = (m: Moneda) => {
    if (m === real.settings.moneda) return
    const antes = real.settings.moneda
    update((d) => {
      d.hasSettings = true
      d.settings.moneda = m
      // Si el límite de gastos hormiga seguía en el de la otra moneda, se ajusta al de esta.
      if (d.settings.hormigaMax === MONEDAS[antes].hormiga) d.settings.hormigaMax = MONEDAS[m].hormiga
    })
    toast.success(`Moneda: ${MONEDAS[m].nombre} (${MONEDAS[m].sim})`)
  }
  const setNombre = (n: string) => {
    update((d) => {
      d.hasSettings = true
      d.settings.nombre = n.trim().slice(0, 30)
    })
    toast.success("Guardado")
  }

  const setFoto = (src: string | null) => {
    update((d) => {
      d.hasSettings = true
      if (src) d.settings.avatar = src
      else delete d.settings.avatar
    })
    toast.success(src ? "Foto de perfil guardada" : "Foto de perfil quitada")
  }

  const findTx = (t: Tx) => (real.months[ym(t.d)] || []).find((x) => x.id === t.id)
  const openTx = (t: Tx) => {
    if (guardDemo()) return
    const found = findTx(t)
    if (found) open({ kind: "tx", tx: found })
  }
  const newTx = (type?: TxType) => loaded && open({ kind: "tx", tx: null, type })
  const memory = mode === "memory"
  // En un dispositivo nuevo, mientras bajan los datos de la nube: esqueleto en vez del ejemplo.
  const cloudLoading = !!cloud.user && cloud.status === "syncing" && showingDemo
  const showMonth = MONTH_VIEWS.includes(view)
  const tab = tabOf(view)

  // Extras apuntados en el mes de la nómina que se va a crear (sugerencia).
  const payslipMonth = sheet?.kind === "payslip" ? sheet.payslip?.m || addMonths(CUR(), -1) : addMonths(CUR(), -1)
  const extrasSuggestion = React.useMemo(() => {
    const s = summarize(monthDays(dayTotals(real.work.shifts, real.work.cfg), payslipMonth), real.work.cfg)
    return { min: s.extra, c: s.extraPay }
  }, [real.work, payslipMonth])

  return (
    <>
      <div aria-hidden className="bg-sky fixed inset-0 -z-10" />
      <Splash />
      {gate ? <LoginGate cloud={cloud} onLocal={continueLocal} /> : null}
      <DynamicIsland busy={!!cloud.user && cloud.status === "syncing"} />
      <OrbiTour open={tour} onClose={() => setTour(false)} />
      <ConflictDialog cloud={cloud} />
      {loaded && onboard ? (
        <Onboarding
          key={obKey}
          open
          data={real}
          onFinish={onboardFinish}
          onLater={onboardLater}
          accountOnly={obAccount}
          onMoneda={cambiarMoneda}
          onLocal={() => {
            try {
              localStorage.setItem("orbe.cuenta", "local")
            } catch {}
          }}
          cloud={{ enabled: cloud.enabled, signedIn: !!cloud.user, sendCode: cloud.sendCode, verifyCode: cloud.verifyCode }}
        />
      ) : null}
      <SideNav view={view} onGo={(v) => go(v)} onAdd={() => loaded && open({ kind: "add" })} />
      <SideMenu
        open={menu}
        onOpenChange={setMenu}
        view={view}
        name={real.settings.nombre}
        avatar={real.settings.avatar}
        email={cloud.user?.email ?? null}
        cloud={cloud.user ? cloud.status : null}
        onGo={(v) => go(v)}
        onSection={goSection}
      />
      <div className="lg:pl-[260px]">
      <div className="mx-auto max-w-[1080px] px-4 pb-40 lg:px-8 lg:pb-16">
        <header className="pt-safe sticky top-0 z-20 -mx-4 mb-3 bg-gradient-to-b from-(--sky-1) from-60% to-transparent px-4 pb-4 lg:static lg:mx-0 lg:mb-5 lg:bg-none lg:px-0 lg:pt-7 lg:pb-0">
          <div className="flex h-12 items-center justify-between gap-3">
            {view === "inicio" ? (
              <div className="flex min-w-0 items-center gap-3">
                {real.settings.nombre || real.settings.avatar ? (
                  <button
                    type="button"
                    aria-label="Tu perfil"
                    onClick={() => go("mas")}
                    className="shrink-0 rounded-full"
                  >
                    <Avatar src={real.settings.avatar} nombre={real.settings.nombre} className="size-11 text-lg" />
                  </button>
                ) : (
                  <OrbeMark className="size-11 lg:hidden" />
                )}
                <h1 className="grid min-w-0 leading-tight">
                  <span className="text-[13px] text-muted-foreground">{loaded ? greeting() : "Hola"}</span>
                  <span className="truncate font-serif text-[25px] leading-none text-primary">
                    {real.settings.nombre || "Tu dinero hoy"}
                  </span>
                </h1>
              </div>
            ) : (
              <h1 className="min-w-0 truncate font-heading text-[22px] font-bold tracking-tight lg:text-[28px]">{TITLES[view]}</h1>
            )}
            <div className="flex shrink-0 items-center gap-2">
              {loaded ? <OrbiBuddy view={view} data={D} nombre={real.settings.nombre} hidden={!buddyOn || tour || onboard} /> : null}
              {showMonth ? <MonthBar month={month} setMonth={setMonth} className="hidden lg:flex" /> : null}
              {memory ? <span className="rounded-full bg-bad/12 px-2 py-1 text-[11px] font-semibold text-bad">Sin guardar</span> : null}
              {cloud.enabled ? (
                <button
                  type="button"
                  aria-label="Tu cuenta y la nube"
                  onClick={() => goSection("cuenta")}
                  className="surface-solid grid size-11 place-items-center rounded-full"
                >
                  <CloudBadge status={cloud.user ? cloud.status : null} />
                </button>
              ) : null}
              <button
                type="button"
                data-tour="nav-mas"
                aria-label="Abrir menú"
                aria-expanded={menu}
                onClick={() => setMenu(true)}
                className="surface-solid grid size-11 place-items-center rounded-full lg:hidden"
              >
                <MenuIcon className="size-5" />
              </button>
            </div>
          </div>
        </header>

        {showMonth ? <MonthBar month={month} setMonth={setMonth} className="mb-4 lg:hidden" /> : null}

        <main id="view" tabIndex={-1} className="outline-none" key={view}>
          {!loaded ? (
            <HomeSkeleton />
          ) : cloudLoading ? (
            <HomeSkeleton label="Trayendo tus datos de la nube…" />
          ) : (
            <>
              <Banners demo={showingDemo} memory={memory} onStart={startFresh} />
              {view === "inicio" ? (
                <HomeView
                  data={D}
                  demo={showingDemo}
                  onNewTx={newTx}
                  onOpenTx={openTx}
                  onGo={(v) => go(v)}
                  onClock={clockToday}
                  onRegisterRec={(r) => registerRecs([r], CUR())}
                  onRegisterAll={(rs) => registerRecs(rs, CUR())}
                  profileCard={
                    !profileComplete(real.settings.perfil) && obPref === "later"
                      ? { onStart: openOnboarding, onDismiss: () => savePref("hidden") }
                      : undefined
                  }
                />
              ) : view === "resumen" ? (
                <ResumenView
                  data={D}
                  month={month}
                  demo={showingDemo}
                  onMonth={setMonth}
                  onOpenTx={openTx}
                  onNewTx={() => newTx()}
                  onRegisterRec={(r) => registerRecs([r], month)}
                  onRegisterAll={(rs) => registerRecs(rs, month)}
                  onSeeAll={() => go("movimientos")}
                />
              ) : view === "movimientos" ? (
                <MovView data={D} month={month} filters={filters} setFilters={setFilters} onOpenTx={openTx} onNewTx={() => newTx()} />
              ) : view === "presupuesto" ? (
                <PresView data={D} month={month} demo={showingDemo} onBudget={setBudget} />
              ) : view === "metas" ? (
                <MetasView
                  goals={D.goals}
                  onNew={() => open({ kind: "goal", goal: null })}
                  onEdit={(g) => !guardDemo() && open({ kind: "goal", goal: g })}
                  onAport={(g, sign) => !guardDemo() && open({ kind: "aport", goal: g, sign })}
                />
              ) : view === "hormiga" ? (
                <HormigaView data={D} month={month} onOpenTx={openTx} onMax={setHormigaMax} />
              ) : view === "trabajo" || view === "nominas" ? (
                <WorkView
                  data={D}
                  month={month}
                  tab={view === "nominas" ? "nominas" : "jornadas"}
                  onTab={(t) => go(t === "nominas" ? "nominas" : "trabajo")}
                  onDay={(date) => open({ kind: "day", date })}
                  onClock={clockToday}
                  onCfg={() => open({ kind: "workcfg" })}
                  onSchedule={() => open({ kind: "schedule" })}
                  onWeekPlan={(week) => open({ kind: "weekplan", week })}
                  onFill={fillFromSchedule}
                  onNewPayslip={() => openPayslip(null)}
                  onEditPayslip={openPayslip}
                />
              ) : (
                <PerfilView
                  data={real}
                  memory={memory}
                  seccion={seccion}
                  onSeccion={setSeccion}
                  tapada={!!sheet || !!cloud.conflict || onboard || gate || tour}
                  perfilHecho={profileComplete(real.settings.perfil)}
                  cloud={cloud}
                  reminders={reminders}
                  pwa={pwa}
                  buddyOn={buddyOn}
                  onBuddy={toggleBuddy}
                  onTour={startTour}
                  onCuestionario={openOnboarding}
                  onNombre={setNombre}
                  onFoto={setFoto}
                  onMoneda={cambiarMoneda}
                  onSaldo={setSaldo}
                  onJornada={() => open({ kind: "workcfg" })}
                  onNewRec={() => open({ kind: "rec", rec: null })}
                  onEditRec={(r) => open({ kind: "rec", rec: r })}
                  onToggleRec={toggleRec}
                  onNewCat={() => open({ kind: "cat" })}
                  onRenameCat={renameCat}
                  onGroupCat={groupCat}
                  onDeleteCat={deleteCat}
                  onExportCSV={exportCSV}
                  onExportJSON={exportJSON}
                  onCopyCSV={copyCSV}
                  onImport={importFile}
                  onWipe={wipe}
                />
              )}
            </>
          )}
        </main>

        <BottomNav tab={tab} onGo={(v) => go(v)} onAdd={() => loaded && open({ kind: "add" })} />

        {/* Diálogos: la key fuerza un formulario limpio cada vez que se abre. */}
        {sheet?.kind === "add" ? (
          <AddSheet
            key={sheetKey}
            onClose={close}
            onPick={(k) => {
              if (k === "g" || k === "i") open({ kind: "tx", tx: null, type: k })
              else if (k === "shift") open({ kind: "shift", shift: null, date: todayStr() })
              else open({ kind: "payslip", payslip: null })
            }}
          />
        ) : null}
        {sheet?.kind === "tx" ? (
          <TxDialog
            key={sheetKey}
            open
            tx={sheet.tx}
            cats={real.settings.cats}
            defaultDate={defaultDate()}
            lastType={sheet.type ?? last.type}
            lastCat={last.cat}
            hormigaMax={real.settings.hormigaMax}
            onClose={close}
            onSave={saveTx}
            onDelete={deleteTx}
          />
        ) : null}
        {sheet?.kind === "shift" ? (
          <ShiftDialog
            key={sheetKey}
            open
            shift={sheet.shift}
            date={sheet.date}
            cfg={real.work.cfg}
            sameDay={real.work.shifts.filter((s) => s.d === (sheet.shift?.d || sheet.date))}
            onClose={close}
            onSave={saveShift}
            onDelete={deleteShift}
          />
        ) : null}
        {sheet?.kind === "payslip" ? (
          <PayslipDialog
            key={sheetKey}
            open
            payslip={sheet.payslip}
            month={CUR()}
            suggestExtras={extrasSuggestion}
            onClose={close}
            onSave={savePayslip}
            onDelete={deletePayslip}
          />
        ) : null}
        {sheet?.kind === "day" ? (
          <DayDialog
            key={sheetKey}
            open
            date={sheet.date}
            fichar={sheet.fichar}
            cfg={real.work.cfg}
            allShifts={real.work.shifts}
            note={real.work.notes?.[sheet.date] || ""}
            onClose={close}
            onSave={saveDay}
            onMore={() => {
              const s = real.work.shifts.find((x) => x.d === sheet.date) || null
              openDay(sheet.date, s)
            }}
          />
        ) : null}
        {sheet?.kind === "weekplan" ? (
          <WeekPlanDialog key={sheetKey} open cfg={real.work.cfg} shifts={real.work.shifts} initialWeek={sheet.week} onClose={close} onSave={saveWeekPlan} />
        ) : null}
        {sheet?.kind === "schedule" ? <ScheduleDialog key={sheetKey} open cfg={real.work.cfg} onClose={close} onSave={saveSchedule} /> : null}
        {sheet?.kind === "workcfg" ? <WorkCfgDialog
            key={sheetKey}
            open
            cfg={real.work.cfg}
            onClose={close}
            onSave={saveWorkCfg}
            onSchedule={(c) => {
              update((d) => {
                d.work.cfg = c
                d.hasSettings = true
              })
              open({ kind: "schedule" })
            }}
          /> : null}
        {sheet?.kind === "goal" ? (
          <GoalDialog key={sheetKey} open goal={sheet.goal} onClose={close} onSave={saveGoal} onDelete={deleteGoal} />
        ) : null}
        {sheet?.kind === "aport" ? (
          <AportDialog key={sheetKey} open goal={sheet.goal} sign={sheet.sign} onClose={close} onSave={(c) => aport(sheet.goal, sheet.sign, c)} />
        ) : null}
        {sheet?.kind === "rec" ? (
          <RecDialog key={sheetKey} open rec={sheet.rec} cats={real.settings.cats} onClose={close} onSave={saveRec} onDelete={deleteRec} />
        ) : null}
        {sheet?.kind === "cat" ? <CatDialog key={sheetKey} open cats={real.settings.cats} onClose={close} onSave={saveCat} /> : null}
        {sheet?.kind === "confirm" ? (
          <ConfirmDialog key={sheetKey} open title={sheet.title} yes={sheet.yes} danger={sheet.danger} onClose={close} onYes={sheet.onYes}>
            {sheet.body}
          </ConfirmDialog>
        ) : null}
        {sheet?.kind === "text" ? <TextDialog key={sheetKey} open title={sheet.title} text={sheet.text} onClose={close} /> : null}
      </div>
      </div>
    </>
  )
}

/* ---------- piezas del armazón ---------- */
function BottomNav({ tab, onGo, onAdd }: { tab: Tab; onGo: (v: View) => void; onAdd: () => void }) {
  const item = (v: Exclude<Tab, "otro">, label: string, Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>) => (
    <button
      type="button"
      data-tour={`nav-${v}`}
      aria-current={tab === v ? "page" : undefined}
      onClick={() => onGo(v)}
      className={cn(
        "grid h-14 content-center justify-items-center gap-1 rounded-[20px] text-[10.5px] font-medium tracking-tight text-muted-foreground transition-colors",
        tab === v && "font-bold text-primary"
      )}
    >
      <Icon className="size-[22px]" strokeWidth={tab === v ? 2.4 : 1.9} />
      {label}
    </button>
  )
  return (
    <nav
      aria-label="Secciones"
      className="surface-solid fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-md grid-cols-[1fr_1fr_auto_1fr_1fr] items-center rounded-[28px] p-1.5 lg:hidden"
    >
      {item("inicio", "Inicio", HouseIcon)}
      {item("resumen", "Análisis", ChartPieIcon)}
      <button
        type="button"
        data-tour="nav-add"
        aria-label="Añadir"
        onClick={onAdd}
        className="mx-1.5 grid size-14 place-items-center rounded-[20px] bg-hero text-hero-foreground shadow-[0_12px_20px_-8px_var(--hero),inset_0_2px_1px_rgb(255_255_255/0.35)] transition-transform active:scale-95"
      >
        <PlusIcon className="size-7" strokeWidth={2.6} />
      </button>
      {item("trabajo", "Trabajo", ClockIcon)}
      {item("movimientos", "Movimientos", ListIcon)}
    </nav>
  )
}

const SIDE: { v: View; label: string; Icon: React.ComponentType<{ className?: string }>; tour?: string }[] = [
  { v: "inicio", label: "Inicio", Icon: HouseIcon, tour: "nav-inicio" },
  { v: "resumen", label: "Análisis", Icon: ChartPieIcon, tour: "nav-resumen" },
  { v: "movimientos", label: "Movimientos", Icon: ListIcon },
  { v: "trabajo", label: "Trabajo", Icon: ClockIcon, tour: "nav-trabajo" },
  { v: "nominas", label: "Nóminas", Icon: FileTextIcon },
  { v: "hormiga", label: "Gastos hormiga", Icon: BugIcon },
  { v: "presupuesto", label: "Presupuestos", Icon: TargetIcon },
  { v: "metas", label: "Ahorro y metas", Icon: PiggyBankIcon },
]

/** Navegación lateral de escritorio (desde 1024 px). */
function SideNav({ view, onGo, onAdd }: { view: View; onGo: (v: View) => void; onAdd: () => void }) {
  const { resolvedTheme } = useTheme()
  const switchTheme = useThemeSwitch()
  // El tema solo se conoce en el navegador: hasta entonces, «Modo oscuro» (igual en servidor y cliente).
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
  const dark = mounted && resolvedTheme === "dark"
  const link = (v: View, label: string, Icon: React.ComponentType<{ className?: string }>, tour?: string) => (
    <button
      key={v}
      type="button"
      data-tour={tour}
      aria-current={view === v ? "page" : undefined}
      onClick={() => onGo(v)}
      className={cn(
        "flex h-10 w-full items-center gap-3 rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        view === v && "bg-secondary font-semibold text-secondary-foreground hover:bg-secondary hover:text-secondary-foreground"
      )}
    >
      <Icon className={cn("size-[18px]", view === v && "text-primary")} />
      {label}
    </button>
  )
  return (
    <aside
      aria-label="Secciones"
      className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col gap-6 overflow-y-auto bg-card/70 px-4 pt-7 pb-5 lg:flex"
    >
      <div className="px-2">
        <OrbeWordmark />
      </div>
      <Button data-tour="nav-add" size="lg" onClick={onAdd}>
        <PlusIcon className="size-5" strokeWidth={2.6} /> Añadir
      </Button>
      <nav className="grid gap-1">{SIDE.map((x) => link(x.v, x.label, x.Icon, x.tour))}</nav>
      <div className="mt-auto grid gap-1 border-t pt-4">
        {link("mas", "Perfil y ajustes", UserRoundIcon, "nav-mas")}
        <button
          type="button"
          onClick={(e) => switchTheme(e.currentTarget)}
          className="flex h-10 w-full items-center gap-3 rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {dark ? <SunIcon className="size-[18px]" /> : <MoonIcon className="size-[18px]" />}
          {dark ? "Modo claro" : "Modo oscuro"}
        </button>
        <a
          href="mailto:soporte.moneycare.orbe@gmail.com"
          className="flex h-10 w-full items-center gap-3 rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <LifeBuoyIcon className="size-[18px]" />
          Ayuda
        </a>
      </div>
    </aside>
  )
}

function AddSheet({ onClose, onPick }: { onClose: () => void; onPick: (k: "g" | "i" | "shift" | "payslip") => void }) {
  const opts = [
    { k: "g", label: "Gasto", sub: "Compra, factura, café…", Icon: ArrowUpRightIcon, cls: "bg-hero text-hero-foreground" },
    { k: "i", label: "Ingreso", sub: "Nómina, bizum, extra…", Icon: ArrowDownLeftIcon, cls: "bg-pos/14 text-pos" },
    { k: "shift", label: "Jornada", sub: "Horas trabajadas", Icon: ClockIcon, cls: "bg-gold-soft text-gold-ink" },
    { k: "payslip", label: "Nómina", sub: `Bruto, ${retenciones().ret} y neto`, Icon: FileTextIcon, cls: "bg-secondary text-primary" },
  ] as const
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>¿Qué quieres apuntar?</DialogTitle>
          <DialogDescription className="sr-only">Elige una opción</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2.5">
          {opts.map(({ k, label, sub, Icon, cls }) => (
            <button
              key={k}
              type="button"
              onClick={() => onPick(k)}
              className="grid gap-3 rounded-[22px] bg-muted/70 p-4 text-left transition-transform active:scale-[0.97]"
            >
              <span className={cn("grid size-11 place-items-center rounded-full", cls)}>
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block font-semibold">{label}</span>
                <span className="block text-xs text-muted-foreground">{sub}</span>
              </span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function MonthBar({ month, setMonth, className }: { month: string; setMonth: (m: string) => void; className?: string }) {
  const cur = CUR()
  return (
    <div className={cn("surface-solid flex h-11 items-center justify-between gap-1 rounded-full px-1", className)}>
      <Button variant="ghost" size="icon" className="size-9" aria-label="Mes anterior" onClick={() => setMonth(addMonths(month, -1))}>
        <ChevronLeftIcon />
      </Button>
      <span className="flex min-w-36 items-center justify-center gap-2">
        <span className="font-semibold tracking-tight first-letter:uppercase">{monthLabel(month)}</span>
        {month !== cur ? (
          <button
            type="button"
            className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground"
            onClick={() => setMonth(cur)}
          >
            Hoy
          </button>
        ) : null}
      </span>
      <Button variant="ghost" size="icon" className="size-9" aria-label="Mes siguiente" onClick={() => setMonth(addMonths(month, 1))}>
        <ChevronRightIcon />
      </Button>
    </div>
  )
}
