"use client"

import * as React from "react"
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardPasteIcon,
  CloudIcon,
  DownloadIcon,
  KeyRoundIcon,
  LifeBuoyIcon,
  LoaderCircleIcon,
  MailIcon,
  MoonIcon,
  PencilIcon,
  RefreshCwIcon,
  SmartphoneIcon,
  SunIcon,
} from "lucide-react"

import { useLoginForm } from "@/components/finanzas/account-card"
import { OrbeGlyph } from "@/components/finanzas/logo"
import { Orbi } from "@/components/finanzas/orbi"
import type { Cloud } from "@/hooks/use-cloud"
import { usePwa } from "@/hooks/use-pwa"
import { readPendingLogin } from "@/lib/pending-login"
import { useThemeSwitch } from "@/lib/theme-transition"
import { cn } from "@/lib/utils"

/**
 * Pantalla de entrada: la app queda detrás hasta elegir «Iniciar sesión» o «Continuar sin cuenta».
 * Sale al abrir sin sesión (si no se eligió antes «sin cuenta») y siempre al cerrar sesión.
 * Mismo diseño que la de IRONLOG (relieve suave, utilidades `neu-*` de globals.css), en índigo y con Orbi.
 */
export function LoginGate({
  cloud,
  onLocal,
}: {
  cloud: Cloud
  onLocal: () => void
}) {
  // Si se salió a copiar el código del correo, se vuelve directo al formulario.
  const [modo, setModo] = React.useState<"elegir" | "cuenta">(() =>
    readPendingLogin() ? "cuenta" : "elegir"
  )

  // La página de detrás no se desplaza mientras la pantalla está abierta.
  React.useEffect(() => {
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = "hidden"
    return () => {
      html.style.overflow = prev
    }
  }, [])

  const acceso = modo === "cuenta" && cloud.authReady

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
      data-lenis-prevent
      className="fixed inset-0 z-[80] overflow-y-auto neu-bg"
    >
      <Marco onBack={acceso ? () => setModo("elegir") : undefined}>
        {acceso ? (
          <Acceso cloud={cloud} onLocal={onLocal} />
        ) : (
          <Elegir
            checking={!cloud.authReady}
            onAccount={() => setModo("cuenta")}
            onLocal={onLocal}
          />
        )}
      </Marco>
    </div>
  )
}

function Elegir({
  checking,
  onAccount,
  onLocal,
}: {
  checking: boolean
  onAccount: () => void
  onLocal: () => void
}) {
  const opcion =
    "relative flex items-center gap-4 rounded-[2rem] py-[clamp(0.75rem,2.4dvh,1.25rem)] pr-14 pl-4 text-left transition sm:pl-5"
  return (
    <>
      <LogoTile />
      <Titulo sub="¿Cómo quieres empezar?">Bienvenido a Orbe</Titulo>

      {checking ? (
        <p className="mt-(--a-salto) flex items-center justify-center gap-2 rounded-full px-6 py-4 text-sm text-muted-foreground neu-inset-sm">
          <LoaderCircleIcon className="size-4 animate-spin" /> Comprobando tu
          sesión…
        </p>
      ) : (
        <div className="mt-(--a-salto) grid w-full gap-[calc(var(--a-hueco)*1.4)]">
          <button
            type="button"
            onClick={onAccount}
            className={cn(opcion, "neu-hero hover:brightness-105 active:scale-[0.99]")}
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/35">
              <CloudIcon className="size-6" />
            </span>
            <span className="grid gap-0.5">
              <span className="text-[17px] leading-snug font-semibold">
                Iniciar sesión o crear cuenta
              </span>
              <span className="text-sm text-white/90">
                Tus datos en la nube, en el móvil y el ordenador.
              </span>
            </span>
            <ArrowRightIcon aria-hidden className="absolute right-5 size-5" />
          </button>

          <button
            type="button"
            onClick={onLocal}
            className={cn(opcion, "neu-raised-sm active:neu-inset-sm")}
          >
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl text-primary neu-inset-sm">
              <SmartphoneIcon className="size-6" />
            </span>
            <span className="grid gap-0.5">
              <span className="text-[17px] leading-snug font-semibold">
                Continuar sin cuenta
              </span>
              <span className="text-sm text-muted-foreground">
                Todo se guarda solo en este dispositivo.
              </span>
            </span>
            <ChevronRightIcon
              aria-hidden
              className="absolute right-5 size-5 text-muted-foreground"
            />
          </button>
        </div>
      )}

      <Condiciones />
    </>
  )
}

/** Entrar con el correo: primero la dirección y después el código que llega. Sin contraseñas. */
function Acceso({ cloud, onLocal }: { cloud: Cloud; onLocal: () => void }) {
  const f = useLoginForm(cloud)
  const pwa = usePwa()
  const conCodigo = f.step === "code"

  return (
    <>
      <LogoTile />
      <Titulo sub={conCodigo ? "Escribe el código" : "Sin contraseñas"}>
        {conCodigo ? "Revisa tu correo" : "Entra en Orbe"}
      </Titulo>

      <form
        onSubmit={conCodigo ? f.verify : f.send}
        noValidate
        className="mt-(--a-salto) grid w-full gap-(--a-hueco)"
      >
        <p className="text-center text-sm text-balance text-muted-foreground">
          {conCodigo ? (
            <>
              Te he enviado un código a{" "}
              <b className="wrap-anywhere text-foreground">{f.email}</b>. Puede
              tardar un minuto; mira también en spam.
            </>
          ) : (
            "Te envío un código por correo. Si es tu primera vez, la cuenta se crea sola."
          )}
        </p>

        {conCodigo ? (
          <Campo
            key="codigo"
            icon={<KeyRoundIcon className="size-5" />}
            label="Código del correo"
            placeholder="Código"
            error={!!f.msg}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={10}
            autoFocus
            value={f.code}
            onChange={(e) => f.setCode(e.target.value)}
            className="font-semibold tracking-[0.3em] placeholder:font-normal placeholder:tracking-normal"
          />
        ) : (
          <Campo
            key="correo"
            icon={<MailIcon className="size-5" />}
            label="Tu correo electrónico"
            placeholder="tu@correo.com"
            error={!!f.msg}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={f.email}
            onChange={(e) => f.setEmail(e.target.value)}
          />
        )}

        {f.msg ? (
          <p
            role="alert"
            id="gate-error"
            className="text-center text-sm font-medium text-destructive"
          >
            {f.msg}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={f.busy}
          className="relative mt-1 flex h-(--a-campo) w-full items-center justify-center gap-2 rounded-full px-14 text-lg font-semibold transition neu-hero hover:brightness-105 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
        >
          {f.busy ? <LoaderCircleIcon className="size-5 animate-spin" /> : null}
          {conCodigo ? "Entrar" : "Enviarme un código"}
          <span
            aria-hidden
            className="absolute right-1.5 grid size-[calc(var(--a-campo)-0.75rem)] place-items-center rounded-full bg-white/20 ring-1 ring-white/35"
          >
            <ArrowRightIcon className="size-5" />
          </span>
        </button>

        <div
          aria-hidden
          className="flex items-center gap-4 pt-1 [@media(height<28rem)]:hidden"
        >
          <span className="h-px flex-1 bg-foreground/15" />
          <span className="text-xs tracking-[0.3em] text-muted-foreground uppercase">
            {conCodigo ? "¿no llega?" : "o también"}
          </span>
          <span className="h-px flex-1 bg-foreground/15" />
        </div>

        <div className="flex w-full gap-(--a-hueco)">
          {conCodigo ? (
            <>
              <button type="button" onClick={() => void f.paste()} className={TILE}>
                <TileInner icon={ClipboardPasteIcon} label="Pegar código" />
              </button>
              <button
                type="button"
                disabled={f.busy}
                onClick={() => void f.send()}
                className={TILE}
              >
                <TileInner icon={RefreshCwIcon} label="Reenviar" />
              </button>
              <button type="button" onClick={f.changeEmail} className={TILE}>
                <TileInner icon={PencilIcon} label="Otro correo" />
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={onLocal} className={TILE}>
                <TileInner icon={SmartphoneIcon} label="Sin cuenta" />
              </button>
              {pwa.installed ? null : (
                <Instalar pwa={pwa} className={TILE}>
                  <TileInner icon={DownloadIcon} label="Instalar" />
                </Instalar>
              )}
              <a
                href="mailto:soporte.moneycare.orbe@gmail.com"
                className={TILE}
              >
                <TileInner icon={LifeBuoyIcon} label="Ayuda" />
              </a>
            </>
          )}
        </div>
      </form>

      <Condiciones />
    </>
  )
}

/** Marco común: círculos en relieve, volver y tema arriba y, en el ordenador, el panel con Orbi. */
function Marco({
  onBack,
  children,
}: {
  onBack?: () => void
  children: React.ReactNode
}) {
  const pwa = usePwa()
  return (
    <section className="relative flex min-h-dvh flex-col overflow-hidden text-foreground acceso-medidas neu-bg">
      <Decoracion />

      <div className="absolute inset-x-0 top-0 z-20 mx-auto flex max-w-7xl items-center justify-between px-5 pt-[max(env(safe-area-inset-top),var(--a-borde))] sm:px-8 lg:relative lg:w-full lg:pt-5">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Volver"
            className="grid size-12 place-items-center rounded-2xl text-muted-foreground transition neu-raised-sm hover:text-foreground active:neu-inset-sm"
          >
            <ChevronLeftIcon className="size-5" />
          </button>
        ) : (
          <span />
        )}
        <Tema />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 gap-12 px-5 pt-[max(env(safe-area-inset-top),var(--a-borde))] pb-[max(env(safe-area-inset-bottom),var(--a-borde))] sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-16 lg:pt-2 lg:pb-8">
        <div className="mx-auto flex w-full max-w-[440px] flex-col items-center justify-center">
          {children}
          <p className="mt-(--a-salto) text-center text-xs tracking-[0.3em] text-muted-foreground uppercase [@media(max-height:720px)]:hidden">
            Apunta · Ahorra · Crece
          </p>
        </div>

        <div className="hidden h-[min(760px,calc(100dvh-7rem))] min-h-[420px] rounded-[3rem] p-4 neu-raised lg:block">
          <div className="relative h-full overflow-hidden rounded-[2.4rem] p-10 neu-inset xl:p-12">
            <div
              aria-hidden
              className="absolute right-[-10%] bottom-[-20%] size-[85%] rounded-full bg-[radial-gradient(closest-side,var(--hero),transparent)] opacity-45 blur-2xl"
            />
            <Orbi
              mood="wave"
              className="orbi-float absolute right-[7%] bottom-[5%] z-[5] h-[56%] w-auto"
            />
            <div className="relative z-10 flex h-full flex-col justify-between gap-10">
              <h2 className="max-w-[12ch] font-heading text-[clamp(2.5rem,6.4dvh,4rem)] leading-none font-bold tracking-tight">
                Tu dinero y tus turnos,{" "}
                <span className="text-primary">en un solo sitio</span>
              </h2>
              {pwa.installed ? null : (
                <Instalar
                  pwa={pwa}
                  className="inline-flex h-14 items-center gap-3 self-start rounded-2xl px-6 font-semibold transition neu-raised-sm active:neu-inset-sm"
                >
                  <DownloadIcon className="size-5 shrink-0 text-primary" />
                  Instala la app
                </Instalar>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Círculos que asoman por las esquinas, con el borde en índigo. */
function Decoracion() {
  const circulo =
    "absolute rounded-full from-hero/40 via-hero/10 to-transparent p-3"
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div
        className={cn(
          circulo,
          "-top-24 -left-24 size-72 bg-linear-to-br lg:-top-32 lg:-left-32 lg:size-[26rem]"
        )}
      >
        <div className="size-full rounded-full neu-raised" />
      </div>
      <div className="absolute top-[28%] -right-16 size-40 rounded-full neu-raised lg:top-[12%] lg:-right-12 lg:size-32" />
      <div
        className={cn(
          circulo,
          "-bottom-28 -left-24 size-56 bg-linear-to-br lg:hidden"
        )}
      >
        <div className="size-full rounded-full neu-raised" />
      </div>
      <div
        className={cn(
          circulo,
          "-right-44 -bottom-52 size-[26rem] bg-linear-to-tl lg:-right-56 lg:-bottom-72 lg:size-[34rem]"
        )}
      >
        <div className="size-full rounded-full neu-raised" />
      </div>
    </div>
  )
}

function LogoTile() {
  return (
    <div className="grid size-(--a-logo) shrink-0 place-items-center rounded-[28%] neu-raised [@media(max-height:600px)]:hidden">
      <div className="grid size-[74%] place-items-center rounded-[24%] border border-(--neu-edge) bg-linear-to-b from-white/50 to-white/0 dark:from-white/6">
        <OrbeGlyph className="size-[62%] text-primary drop-shadow-[0_8px_14px_var(--hero)]" />
      </div>
    </div>
  )
}

function Titulo({ children, sub }: { children: string; sub: string }) {
  return (
    <>
      <h1
        id="gate-title"
        className="mt-(--a-salto) text-center font-heading text-(length:--a-titulo) leading-none font-bold tracking-tight"
      >
        {children}
      </h1>
      <p className="mt-(--a-hueco) text-center text-sm tracking-[0.25em] text-muted-foreground">
        {sub}
      </p>
    </>
  )
}

function Tema() {
  const switchTheme = useThemeSwitch()
  const icono =
    "theme-icon absolute size-5 transition-[transform,opacity] duration-500"
  return (
    <button
      type="button"
      data-theme-toggle=""
      onClick={(e) => switchTheme(e.currentTarget)}
      aria-label="Cambiar entre modo claro y oscuro"
      className="relative grid size-12 place-items-center overflow-hidden rounded-2xl transition neu-raised-sm active:neu-inset-sm"
    >
      <SunIcon
        aria-hidden
        className={cn(icono, "scale-0 rotate-90 opacity-0 dark:scale-100 dark:rotate-0 dark:opacity-100")}
      />
      <MoonIcon
        aria-hidden
        className={cn(icono, "scale-100 rotate-0 opacity-100 dark:scale-0 dark:-rotate-90 dark:opacity-0")}
      />
    </button>
  )
}

/** Campo en relieve con icono; al escribir se hunde y se marca en índigo. */
function Campo({
  icon,
  label,
  error,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "aria-label"> & {
  icon: React.ReactNode
  label: string
  error?: boolean
}) {
  return (
    <label
      className={cn(
        "flex h-(--a-campo) items-center gap-4 rounded-2xl px-5 text-lg leading-none transition-shadow neu-raised-sm focus-within:neu-inset-sm",
        error
          ? "outline-2 outline-destructive/70"
          : "focus-within:outline-2 focus-within:outline-primary/60"
      )}
    >
      <span className="shrink-0 text-muted-foreground">{icon}</span>
      <input
        aria-label={label}
        aria-invalid={error}
        aria-describedby={error ? "gate-error" : undefined}
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground",
          className
        )}
        {...props}
      />
    </label>
  )
}

const TILE =
  "grid min-w-0 flex-1 basis-0 justify-items-center gap-1.5 rounded-3xl px-1.5 py-[clamp(0.5rem,1.6dvh,1rem)] text-center transition neu-raised-sm active:neu-inset-sm disabled:opacity-60"

function TileInner({
  icon: Icon,
  label,
}: {
  icon: typeof SmartphoneIcon
  label: string
}) {
  return (
    <>
      <Icon className="size-6 text-primary" />
      <span className="text-xs leading-tight font-semibold">{label}</span>
    </>
  )
}

/** Instala Orbe si el navegador lo permite; si no, enseña los pasos. */
function Instalar({
  pwa,
  className,
  children,
}: {
  pwa: ReturnType<typeof usePwa>
  className: string
  children: React.ReactNode
}) {
  return pwa.canInstall ? (
    <button type="button" onClick={() => void pwa.install()} className={className}>
      {children}
    </button>
  ) : (
    <a href="/descargar" target="_blank" rel="noopener" className={className}>
      {children}
    </a>
  )
}

function Condiciones() {
  return (
    <p className="mt-(--a-salto) text-center text-xs text-balance text-muted-foreground">
      Al continuar aceptas los{" "}
      <a href="/terminos" target="_blank" rel="noopener" className="underline underline-offset-2">
        Términos de uso
      </a>{" "}
      y la{" "}
      <a href="/privacidad" target="_blank" rel="noopener" className="underline underline-offset-2">
        Política de privacidad
      </a>
      .
    </p>
  )
}
