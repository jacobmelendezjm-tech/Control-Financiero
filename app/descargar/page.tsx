import type { Metadata } from "next"

import { InstallCard } from "@/components/install-card"
import { LegalLinks } from "@/components/legal-links"
import { OrbeWordmark } from "@/components/finanzas/logo"
import { Orbi } from "@/components/finanzas/orbi"
import { OG_IMAGE } from "@/lib/legal"

const TITULO = "Descarga Orbe · Tu dinero y tus turnos, en un solo sitio"
const DESCRIPCION = "Instala Orbe gratis en tu móvil: gastos, ahorro, nóminas y horas extra, con Orbi como asistente. Sin anuncios."

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRIPCION,
  alternates: { canonical: "/descargar" },
  openGraph: { title: TITULO, description: DESCRIPCION, url: "/descargar", type: "website", locale: "es_ES", siteName: "Orbe", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", title: TITULO, description: DESCRIPCION, images: [OG_IMAGE] },
}

const FUNCIONES = [
  ["💸", "Ingresos y gastos", "Apunta en un toque y mira tu saldo real al momento."],
  ["🐜", "Gastos hormiga", "Descubre cuánto se te va en pequeños gastos al mes y al año."],
  ["⏱️", "Turnos y horas extra", "Turnos rotativos, fichar la jornada y extras calculadas solas."],
  ["🧾", "Nóminas", "Bruto, IRPF, Seguridad Social y neto, mes a mes."],
  ["🎯", "Ahorro y metas", "Huchas con objetivo para lo que de verdad te importa."],
  ["🔒", "Tus datos, tuyos", "Funciona sin cuenta. Con cuenta, copia en la nube solo para ti."],
] as const

export default function Descargar() {
  return (
    <main className="relative isolate min-h-dvh bg-sky overflow-hidden">
      <div className="mx-auto max-w-5xl px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-12 lg:px-8">
        <header>
          <OrbeWordmark />
        </header>

        <section className="mt-10 grid items-center gap-10 lg:mt-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h1 className="font-heading text-[40px] leading-[1.05] font-bold tracking-tight sm:text-6xl">
              Tu dinero y tus turnos,{" "}
              <span className="text-primary">en un solo sitio</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Gastos, ahorro, nóminas y horas extra en tu móvil, con Orbi como asistente. Gratis, sin anuncios y sin registrarte si no
              quieres.
            </p>
            <InstallCard />
          </div>
          <div className="relative mx-auto hidden w-full max-w-sm sm:block" aria-hidden>
            <Orbi mood="wave" className="orbi-float mx-auto w-56" />
          </div>
        </section>

        <section aria-label="Qué puedes hacer con Orbe" className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FUNCIONES.map(([icono, titulo, texto]) => (
            <div key={titulo} className="surface rounded-[26px] p-5">
              <p className="text-2xl" aria-hidden>
                {icono}
              </p>
              <h2 className="mt-2 font-heading text-lg font-semibold">{titulo}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{texto}</p>
            </div>
          ))}
        </section>

        <footer className="mt-14 border-t pt-6">
          <LegalLinks />
        </footer>
      </div>
    </main>
  )
}
