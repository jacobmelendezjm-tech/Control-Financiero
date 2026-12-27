"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { CatIcon, Chip, HeroCard, ListRow, Eyebrow, Meter, MiniBars, SectionTitle, Stat, WEEKDAYS, WEEKDAY_NAMES } from "@/components/finanzas/kit"
import { catMap, eur, eur0, fmtPlain, hormigaStats, MINUS, pct, sim, type FinanceData, type Tx } from "@/lib/finance"
import { netPerHour } from "@/lib/work"

export function HormigaView({
  data,
  month,
  onOpenTx,
  onMax,
}: {
  data: FinanceData
  month: string
  onOpenTx: (t: Tx) => void
  onMax: (raw: string) => void
}) {
  const hs = hormigaStats(data, month)
  const cm = catMap(data.settings.cats)
  const [max, setMax] = React.useState(fmtPlain(data.settings.hormigaMax))
  const top = hs.top.slice(0, 6)
  const topMax = Math.max(1, ...top.map((t) => t.c))
  const peak = hs.weekday.indexOf(Math.max(...hs.weekday))

  // ¿Cuántas horas de trabajo cuesta? Neto de la última nómina ÷ horas del mes trabajado.
  const perHour = netPerHour(data)
  const workHours = perHour ? hs.total / perHour : 0

  return (
    <div className="view-in grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <div className="grid min-w-0 grid-cols-1 gap-4">
        <HeroCard label={`${hs.count} pequeños gastos`} amount={eur(hs.total)}>
          <div className="mt-4 flex flex-wrap gap-2">
            {hs.year ? <Chip tone="gold">Unos {eur0(hs.year)} al año</Chip> : null}
            {hs.share != null ? <Chip>{pct(hs.share)} de lo que gastas</Chip> : null}
          </div>
        </HeroCard>

        <div className="grid grid-cols-2 gap-3">
          <Stat label="Media al día" value={eur(hs.perDay)} />
          <Stat
            label="En horas de trabajo"
            value={workHours ? `${workHours.toLocaleString("es-ES", { maximumFractionDigits: 1 })} h` : "—"}
            sub={workHours ? "según lo que ganas por hora" : "Dime tu sueldo en tu perfil"}
          />
          <Stat label="Si los reduces a la mitad" value={`+${eur0(hs.year / 2)}`} sub="ahorrarías al año" className="col-span-2" />
        </div>

        <Card>
          <CardContent className="grid gap-3">
            <Eyebrow>Qué día de la semana caes más</Eyebrow>
            <MiniBars
              height={110}
              data={hs.weekday.map((v, i) => ({
                key: String(i),
                label: WEEKDAYS[i],
                value: v,
                display: eur(v),
                highlight: hs.total > 0 && i === peak,
              }))}
            />
            {hs.total > 0 ? (
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <i className="size-2 shrink-0 rounded-full bg-hero" aria-hidden /> Los {WEEKDAY_NAMES[peak]} son tu punto débil.
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="grid gap-2">
            <Eyebrow>¿Qué cuenta como hormiga?</Eyebrow>
            <p className="text-sm text-muted-foreground">
              Gastos que no son fijos ni necesidades y que cuestan como mucho este importe. Puedes marcar o desmarcar cualquier gasto a
              mano al editarlo.
            </p>
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                onMax(max)
              }}
            >
              <Input
                aria-label="Importe máximo de un gasto hormiga"
                inputMode="decimal"
                value={max}
                onChange={(e) => setMax(e.target.value)}
                className="w-28"
              />
              <span className="text-sm text-muted-foreground">{sim()} como máximo</span>
              <Button type="submit" variant="outline" className="ml-auto">
                Guardar
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4">
        <div>
          <SectionTitle>En qué se van</SectionTitle>
          <Card>
            <CardContent>
              {top.length ? (
                <ul className="grid gap-3.5">
                  {top.map((t) => (
                    <li key={t.name} className="grid gap-1">
                      <div className="flex items-baseline justify-between gap-2 text-sm">
                        <span className="truncate font-medium">{t.name}</span>
                        <span className="font-heading font-semibold tabular-nums">{eur(t.c)}</span>
                      </div>
                      <Meter value={t.c / topMax} label={t.name} />
                      <span className="text-xs text-muted-foreground">
                        {t.n} {t.n === 1 ? "vez" : "veces"} · {eur(t.c / t.n)} de media
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-4 text-center text-sm text-muted-foreground">No hay gastos hormiga este mes. ¡Bien hecho!</p>
              )}
            </CardContent>
          </Card>
        </div>

        {hs.txs.length ? (
          <div>
            <SectionTitle>Todos los de este mes</SectionTitle>
            <Card className="py-1.5">
              <ul className="divide-y">
                {hs.txs.map((t) => (
                  <li key={t.id}>
                    <ListRow
                      onClick={() => onOpenTx(t)}
                      icon={<CatIcon id={t.cat} />}
                      title={t.n || cm[t.cat]?.n}
                      sub={`${t.d.slice(8)}/${t.d.slice(5, 7)} · ${cm[t.cat]?.n}`}
                      amount={MINUS + eur(t.c)}
                      className="px-4"
                    />
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        ) : null}
      </div>
    </div>
  )
}
