import { Skeleton } from "@/components/ui/skeleton"

/** Esqueleto con la forma de la pantalla de Inicio (mientras se leen o se bajan los datos). */
export function HomeSkeleton({ label = "Cargando tus cuentas…" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="grid gap-4 lg:grid-cols-2 lg:items-start">
      <span className="sr-only">{label}</span>
      <div className="grid gap-4">
        {/* tarjeta de saldo */}
        <div className="grid gap-3 surface-solid rounded-[30px] p-5">
          <Skeleton className="h-3 w-24 rounded-full" />
          <Skeleton className="h-12 w-56 rounded-xl" />
          <Skeleton className="h-3 w-48 rounded-full" />
        </div>
        {/* accesos rápidos */}
        <div className="grid grid-cols-4 gap-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="surface grid justify-items-center gap-2 rounded-[22px] py-3.5">
              <Skeleton className="size-10 rounded-full" />
              <Skeleton className="h-3 w-12 rounded-full" />
            </div>
          ))}
        </div>
        <Skeleton className="h-28 rounded-[26px]" />
      </div>
      <div className="grid gap-2.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="surface flex items-center gap-3 rounded-[22px] px-3 py-2.5">
            <Skeleton className="size-11 rounded-2xl" />
            <div className="grid flex-1 gap-1.5">
              <Skeleton className="h-3.5 w-3/5 rounded-full" />
              <Skeleton className="h-2.5 w-2/5 rounded-full" />
            </div>
            <Skeleton className="h-4 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

/** Esqueleto genérico de página (rutas que cargan). */
export function PageSkeleton() {
  return (
    <div role="status" className="mx-auto grid max-w-2xl gap-4 px-5 py-10">
      <span className="sr-only">Cargando…</span>
      <Skeleton className="h-4 w-28 rounded-full" />
      <Skeleton className="h-9 w-56 rounded-lg" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="grid gap-2 pt-4">
          <Skeleton className="h-5 w-40 rounded-lg" />
          <Skeleton className="h-3 w-full rounded-full" />
          <Skeleton className="h-3 w-11/12 rounded-full" />
          <Skeleton className="h-3 w-4/5 rounded-full" />
        </div>
      ))}
    </div>
  )
}
