# Orbe (MoneyCare) — memoria de proyecto y traspaso

Este documento sirve para que una persona o asistente pueda retomar Orbe sin depender de conversaciones anteriores. Resume el estado del código, las decisiones tomadas y lo que queda pendiente. Manténlo actualizado al completar cambios importantes.

**Hoja de ruta completa**: `Mejoras_Futuro.md`. Aquí solo queda lo que ya existe, lo decidido y lo pendiente inmediato.

**Diario del proyecto**: `avances.md` (qué se hizo cada día). Al cerrar una sesión, añadir allí una entrada además de actualizar este archivo.

## Límites de este registro

- El historial de git empieza en `0d08746` (2026-11-18, «Añadir web Mis Finanzas»): una versión HTML de un solo archivo (`public/mis-finanzas.html`), que después se reconstruyó en Next.js (`41f62ca`, 2026-11-19). Lo anterior no tiene registro.
- Lo que no esté en el código, en `git log` o aquí no se puede reconstruir: no inferirlo.

## Producto

Orbe es una app de finanzas personales en español (España, euros) para móvil, tablet y escritorio. Nombre en la web: **Orbe · Control financiero**; el dominio de Vercel y el correo de soporte usan **MoneyCare** (`moneycare-five.vercel.app`, `soporte.moneycare.orbe@gmail.com`).

- Usuario de referencia: cobra una nómina de 830–930 € netos que varía con el IRPF y las horas extra, y trabaja por turnos rotativos (una semana de jueves a domingo, la siguiente de viernes a domingo).
- Identidad visual (desde el 2026-12-27, a partir de una referencia del usuario: app de recordatorios clara y minimalista): fondo perla lavanda quieto (`bg-sky`), tarjetas blancas muy redondeadas (`surface`, `surface-solid`), **un solo acento índigo** (`--primary`, `--hero` `#4A3FDC`), botones píldora, cifra principal enorme con decimales pequeños. Verde = ingresos, índigo = gastos, ámbar = avisos y extras. Ingresos/gastos `#17936A`/`#4F43E0` (claro) y `#2FA67C`/`#8A82F7` (oscuro), validados para daltonismo y contraste con la skill `dataviz`. Todos los colores son tokens en `app/globals.css` (`:root` y `.dark`): cambiar ahí, no clase a clase. La paleta turquesa anterior ya no se usa en ningún sitio: Orbi también es índigo.
- Tipografías: Inter para todo (`font-sans` y `font-heading`) e Instrument Serif (`font-serif`) solo para el nombre del saludo.
- Marca: logo «anillo con barras» blanco sobre índigo (`components/finanzas/logo.tsx`, `public/icons/`, `app/icon.svg`); `OrbeGlyph` es solo el dibujo, en el color del texto.
- **Orbi**: mascota original (robot de casco blanco y visor oscuro con anillo índigo, inspirado en una imagen de referencia del usuario, sin copiarla). Tiene caras (idle, happy, wave, think, wow), parpadeo y propulsor.

## Repositorio y despliegue

- GitHub (**público**): https://github.com/jacobmelendezjm-tech/Control-Financiero. Rama por defecto: `claude/deploy-finanzas-github-vercel-o8097c`; también existe `main`. **Se suben las dos** en cada cambio (`git push origin main` y `git push origin main:claude/deploy-finanzas-github-vercel-o8097c`).
- Vercel: https://moneycare-five.vercel.app/ — creado por el usuario y conectado al repositorio; cada push despliega solo (comprobado el 2026-11-22). No hay sesión de Vercel en este equipo ni CLI con sesión: lo del panel lo hace el usuario. La conexión de Vercel de Claude existe pero necesita que el usuario autorice el equipo `jacob14-416e`.
- Para comprobar un despliegue desde fuera: Next 16 sirve los JS en `/_next/static/immutable/chunks/`.
- Flujo: cambiar código → `npm run lint`, `npx tsc --noEmit`, `npm run build` → commit → push a las dos ramas → Vercel despliega.

## Stack, ejecución e instrucciones

- Next.js 16.4.5 (App Router, Turbopack), React 19.3, TypeScript, Tailwind CSS 4, shadcn/ui sobre `@base-ui/react`.
- `@supabase/supabase-js`, `next-themes`, `lenis`, `lucide-react`, `sonner`.
- Dependencias: `npm install`. Local: `npm run dev` (http://localhost:3000). Scripts: `lint`, `typecheck`, `build`, `start`, `format`.
- `AGENTS.md` tiene las instrucciones del proyecto (`CLAUDE.md` solo lo referencia). Para cambios de Next.js, leer la documentación de la versión instalada en `node_modules/next/dist/docs/` (esta versión tiene cambios: p. ej. archivos en `/_next/static/immutable/`).
- `next.config.ts`: cabeceras de seguridad básicas y `sw.js` sin caché.
- En este equipo, los comandos de Bash con heredocs muy largos a veces fallan («unexpected EOF»): escribir el archivo con el editor y ejecutarlo después.

## Supabase

- Proyecto `vocggmajzqagykrojwkx` (https://vocggmajzqagykrojwkx.supabase.co), región Europa.
- Claves: `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` en `.env.local` (no se sube) y **por defecto en `lib/supabase.ts`** (la publishable es pública; así Vercel funciona sin variables). Nunca usar la `service_role`.
- Migraciones (`supabase/migrations/`, a mano en el SQL Editor, idempotentes y en transacción; el aviso de «operaciones destructivas» es por los `drop … if exists` y no borra datos; si Supabase ofrece «Run and enable RLS», se puede aceptar):
  1. `20261122000000_orbe_finance_data.sql` — tabla antigua `finance_data` (un JSON por usuario) y `delete_my_account()`. **Aplicada** (comprobado el 2026-11-22).
  2. `20261123000000_orbe_schema.sql` — esquema relacional completo. **Aplicada** (comprobado el 2026-11-22).
  3. `20261124000000_profiles_email.sql` — `profiles.email` mantenido por triggers. **Aplicada** (comprobado el 2026-11-22).
- Modelo, seguridad, vistas y algoritmo de sincronización: `supabase/README.md`. Resumen: 11 tablas con clave `(user_id, id)`, importes en céntimos, borrado lógico (`deleted_at`), `updated_at` por trigger, RLS en todas, perfil y `work_settings` automáticos al registrarse, vistas `v_resumen_mensual`, `v_gasto_por_categoria`, `v_horas_mensuales`, Realtime activado.
- Probado en local con PGlite imitando Supabase (23 comprobaciones del esquema + 6 del correo): RLS, validaciones, `updated_at` no falsificable, vistas (incluido turno nocturno), borrado de cuenta en cascada, idempotencia.
- Auth:
  - Correo sin contraseña: `signInWithOtp` (código de **8 cifras**, la app acepta 6–10) o enlace (PKCE, mismo navegador).
  - URL Configuration: Site URL `https://moneycare-five.vercel.app`; Redirect URLs `https://moneycare-five.vercel.app/**` y `http://localhost:3000/**`.
  - SMTP: **Brevo** (`smtp-relay.brevo.com:587`), remitente `soporte.moneycare.orbe@gmail.com`, nombre «Orbe». Brevo reescribe el remitente a `…@12847146.brevosend.com` por ser un Gmail: por eso Gmail no muestra la foto de perfil. Solución: dominio propio verificado en Brevo. Plan gratuito de Brevo: 300 correos al día compartidos con IRONLOG.
  - Plantillas: `supabase/templates/` (ver su README). Usan `{{ .Data.nombre }}`: la app guarda el nombre del perfil en `user_metadata.nombre`.

## Estructura

### Rutas (`app/`)

- `page.tsx` → `FinanzasApp` (toda la app es una página; las secciones van por `#hash` para que el botón atrás funcione): `#inicio`, `#resumen` (Análisis), `#movimientos`, `#presupuesto`, `#metas`, `#hormiga`, `#trabajo`, `#nominas`, `#mas` (Perfil; `#ajustes` redirige aquí). `#nuevo-gasto` abre el formulario (acceso directo del manifiesto).
- `privacidad/page.tsx` (privacidad y cookies, RGPD), `aviso-legal/page.tsx`, `terminos/page.tsx`: usan `components/legal-page.tsx`; titular, contacto y fecha en `lib/legal.ts`. `components/legal-links.tsx` (enlaces + copyright) va en el menú lateral, en Más y al pie de las páginas legales.
- `layout.tsx` (fuentes, metadatos, `ThemeProvider`, `SmoothScroll`, `Toaster`), `loading.tsx` (esqueleto), `manifest.ts`, `icon.svg`, `apple-icon.png`, `globals.css`.

### Datos y lógica (`lib/`, `hooks/`)

- `lib/finance.ts`: tipos (`FinanceData`, `Tx`, `Category`, `Settings`, `Perfil`, `WorkCfg`, `Schedule`, `Shift`, `Payslip`, `Aporte`…), formato de dinero y fechas, categorías por defecto, `loadAll` (normaliza y migra datos viejos), cálculos (mes, 50/30/20, presupuestos, proyección, gastos hormiga), CSV y datos de ejemplo (`buildDemo`).
- `lib/work.ts`: jornadas (minutos, extras por día, semanas, calendario), horario por turnos (`planFor`, `weekTarget`), nóminas (`payslipYear`, `SS_RATE` 6,48 %), `netPerHour`.
- `lib/orbi.ts`: `orbiSay()` (evento `orbi:say`) y los consejos según pantalla, datos y objetivo.
- `lib/cloud-rows.ts`: traducción `FinanceData` ⇄ filas de las tablas (`toRows`, `fromRows`, `canonical`). La ida y vuelta es idéntica (probado con los datos de ejemplo).
- `lib/supabase.ts`, `lib/scroll.ts` (scroll vía Lenis, pausa con diálogos), `lib/theme-transition.ts` (copiado de IRONLOG).
- `hooks/use-finance.ts`: datos en `localStorage` (clave `mis-finanzas.v1`, la misma desde la versión HTML), modo ejemplo, `update`, `replace`, `wipe`.
- `hooks/use-cloud.ts`: sesión y sincronización por filas (ver `supabase/README.md`); estado en `orbe.sync.v2`.
- `hooks/use-pwa.ts`: registro del service worker (solo en producción) e instalación.

### Componentes (`components/finanzas/`)

- `finanzas-app.tsx`: armazón (cabecera, barra lateral en escritorio ≥1024 px, barra inferior en móvil/tablet, menú «+», diálogos) y todas las acciones sobre los datos.
- Pantallas: `home-view.tsx`, `views.tsx` (Análisis, Movimientos, Presupuestos, Metas; heredadas de la primera versión), `hormiga-view.tsx`, `work-view.tsx` (Jornadas y Nóminas), `perfil-view.tsx` (Perfil).
- Formularios: `dialogs.tsx` (movimiento, meta, aportación, fijo, categoría, confirmación), `work-dialogs.tsx` (jornada, nómina, jornada habitual), `schedule-dialog.tsx` (horario por turnos), `onboarding.tsx` (bienvenida).
- Orbi: `orbi.tsx` (dibujo), `orbi-guide.tsx` (`OrbiBuddy`, en la cabecera en móvil y flotando en la esquina en escritorio, y `OrbiTour`), `splash.tsx` (apertura), `logo.tsx`.
- Otros: `account-card.tsx` (cuenta, conflicto), `app-skeleton.tsx`, `kit.tsx` (piezas comunes: `HeroCard`, `Money`, `ListRow`, `Segmented`, `Chip`, `Stat`, `MiniBars`, `Meter`, iconos de categoría, `useCountUp`), `theme-toggle.tsx`.
- `public/sw.js` (versión en `CACHE`, súbela si cambian los iconos: páginas red primero, estáticos caché primero), `public/icons/`, `public/email/` (imágenes de los correos), `marca/` (imágenes de perfil del correo de soporte).

## Decisiones y preferencias del usuario

- **Principio rector (2026-11-23)**: gestionar dinero y horarios de forma sencilla y rápida; poco texto, pocos pasos, todo a toques. Antes de añadir una función, pensar cómo hacerla en un toque.
- Estética (2026-12-27): sencilla, intuitiva y minimalista. Sustituye al shader «Silk», el cristal y la paleta turquesa de noviembre. Se mantiene la isla dinámica para todos los avisos (`toast` de `@/lib/notify`).
- Calendario: verde = libre, rojo = trabajo, amarillo = cubro a alguien; notas por día.
- Navegación: menú lateral con tres rayas arriba a la derecha; estado de la nube como icono (verde ✓ / rojo !).

- Idioma: español de España, tono cercano; el usuario prefiere que se tome la iniciativa («lánzate», «tú sabes más»).
- Cuenta **opcional** y app **local primero**: sin registro obligatorio; con cuenta, sincroniza. Pensada para que la use más gente.
- Moneda: euros. Nómina variable por IRPF; horas extra importantes.
- Cosas que se copian de IRONLOG cuando el usuario dice «como en las demás apps»: cambio de tema con círculo (View Transitions), smooth scroll con Lenis, documentación (`README`, `memory`, `avances`, `Mejoras_Futuro`, `AGENTS`).
- Orbi debe parecerse al robot de su imagen pero ser un diseño propio.
- Correos bonitos, personalizados y en español; el código del correo en el asunto.
- Horas extra con horario por turnos: un día trabajado fuera del horario cuenta entero como extra (decisión de Claude, pendiente de confirmar por el usuario).

## Recordatorios (desde el 2026-11-23)

- Web Push: `lib/reminders.ts` (agenda y clave pública VAPID), `hooks/use-reminders.ts`, `components/finanzas/reminders-card.tsx` (en Más), `public/sw.js` (eventos `push` y `notificationclick`), `app/api/push/cron/route.ts`.
- Base de datos: `20261125000000_push_reminders.sql` + `supabase/private/push_setup.sql` (claves VAPID, secreto del cron y `pg_cron`; **no está en git**, guardarlo bien: sin él no se pueden regenerar las suscripciones existentes).
- Solo en la app publicada (el service worker no se registra en desarrollo). iPhone: solo instalada.

## Estado actual / siguiente paso

- Migraciones de semanas, turnos, intereses, moneda y foto de perfil: **aplicadas** (columnas comprobadas desde fuera el 2026-12-27). Plantillas de correo en índigo: pegadas, según el usuario.
- **Pendiente del usuario**:
  - Probar la sincronización por filas y la foto de perfil con su cuenta real en dos dispositivos (no se pudo probar desde aquí: el código llega a su correo).
  - Subir `marca/perfil-logo.png` como foto de la cuenta de Google de soporte.
  - Ver los vídeos enteros con sonido antes de publicarlos y, si ya había alguno subido, cambiarlo allí a mano.
- Valorar dominio propio para el remitente de correo.
- El aviso de `npm audit` (moderado) viene de dependencias de desarrollo; no se ha forzado `audit fix`.

## Guía rápida para futuras sesiones

1. Leer este archivo, `avances.md` y `supabase/README.md`.
2. `npm install` y `npm run dev`. Para ver la app como nuevo: borrar `localStorage` y `sessionStorage` del sitio (las claves `orbe.*` controlan apertura, tutorial, bienvenida y Orbi).
3. Cambios de datos: tocar a la vez `lib/finance.ts` (tipo y `loadAll`), `lib/cloud-rows.ts` (filas) y, si hace falta, una migración nueva en `supabase/migrations/` (nunca editar una ya aplicada).
4. Comprobar con `npm run lint`, `npx tsc --noEmit` y `npm run build`, y probar en el navegador a 390 px y a 1440 px.
5. Commit en español con la línea de coautoría, push a las dos ramas y añadir una entrada en `avances.md`.

## Turnos rotativos (ficha «Tu jornada»)

- `WorkCfg.modo` ("fijo" | "turnos"; si falta, `modoOf` lo deduce), `turnos` (turnos tipo con nombre) y `extraRegla`.
- Extras con turnos (`dayTotals` en `lib/work.ts`): «turno» = lo que pasa del turno previsto (cuadrante o semana planificada; sin cuadrante, el turno tipo con la hora de entrada más cercana, ±2 h) y el día entero si no tocaba; «semana» = lo que pasa de `horasSemana`, repartido en los días que superan el tope.
- Los turnos tipo salen primero (con nombre) en los atajos de un toque (`usualShifts`); «Fichar hoy» a turnos sin cuadrante abre el día en «Trabajo».

## Pregunta de cuenta al abrir

- `finanzas-app.tsx` abre `Onboarding` al cargar (tras `cloud.authReady`) si falta el perfil o si no hay sesión y `localStorage["orbe.cuenta"] !== "local"`. Con el perfil hecho, `accountOnly` muestra solo el paso «cuenta». En el flujo completo, «cuenta» es el primer paso.

## Inicio de sesión a medias

- `lib/pending-login.ts` guarda `orbe.login` ({email, at}, 1 h) al enviar el código; `Onboarding` y `AccountCard` lo retoman en el paso del código; la apertura se salta y el formulario sale a los 150 ms. Se borra al iniciar sesión (`use-cloud`), al verificar o al «Cambiar de correo».

## Intereses y personalización

- `Perfil.intereses` (`Interes[]`, en el orden elegido; `cleanIntereses`). Perfil completo = `done` + intereses (`profileComplete` en `finanzas-app.tsx`); clave de «luego» `orbe.onboard2`.
- Inicio (`home-view.tsx`): accesos rápidos por intereses; tarjeta de Trabajo solo si `works`.
- El paso «cuenta» del formulario no sale si `orbe.cuenta = local` (salvo inicio de sesión a medias).

## Campaña de vídeo (video Orbi/)

- Fuente única: `video Orbi/07_Proyectos_Editables/motor/campaign.mjs` → `voices.mjs` (Kokoro, necesita Python con kokoro-onnx) → `capturas.mjs` (pantallas de la app, con `npm run dev`; datos de ejemplo y fecha fija) → `build.mjs` (proyectos HyperFrames) → `render.mjs` → `docs.mjs` + `readme.mjs`.
- Pesa unos 600 MB: está en `.gitignore` y en los ignorados de ESLint; nunca se sube al repositorio.
- En índigo y con la app nueva desde el 2026-12-27; la versión turquesa está en `video Orbi/_Version_turquesa/`. Las voces no cambiaron. `Orbe_Google_Play_16x9.mp4` es una copia de la presentación 16:9: `render.mjs` no la actualiza, hay que copiarla a mano. Renderizar todos seguidos en un solo proceso (unos 20 minutos), no en paralelo.

## Legal y derechos de autor

- Software privativo: `LICENSE` («Todos los derechos reservados»), `package.json` con `UNLICENSED`. Titular: Jacob Meléndez (constante `TITULAR` en `lib/legal.ts`).
- Si cambian los datos que salen del dispositivo (nuevo proveedor, analítica, pagos), actualiza `/privacidad` y la fecha `ACTUALIZADO`. Si un día hay ingresos o publicidad, el aviso legal necesitará NIF y domicilio (LSSI art. 10).

## Scroll suave

- `components/smooth-scroll.tsx`: en escritorio (`hover: hover` y `pointer: fine`) **no hay Lenis**: scroll suave nativo de Chrome, que va en su propio hilo (Lenis daba tirones al usuario, con portátil de doble gráfica: Radeon 780M integrada + RTX 5060; Chrome usa la integrada). En táctil, Lenis con `lerp: 0.12`, `allowNestedScroll` y `autoRaf`. No volver a `duration`.
- `lib/scroll.ts`: sin Lenis, `setScrollLocked` pone `html.scroll-locked` (overflow: clip) y `scrollToY` usa `behavior: "instant"` / `"smooth"`.
- Fondo: degradado fijo (`bg-sky`), sin shaders. `components/silk-shader.tsx` solo se usa en la apertura (`splash.tsx`) y lo lee el motor de vídeo (`video Orbi/07_Proyectos_Editables/motor/`).
- Apertura (`splash.tsx`): la original de 3,6 s, en índigo (tokens `--intro-*`). El usuario la echó de menos cuando el rediseño la acortó: **no simplificarla sin preguntar**. Los temporizadores de `finanzas-app.tsx` (2900 ms) y del saludo de Orbi (3300 ms) dependen de su duración. El logo se sincroniza con el reloj de las animaciones CSS y la seda se compila sin bloquear: mantenerlo, o en frío se queda parada.

## Compartir

- Enlace para compartir: `/descargar` (instalar la PWA, pasos por dispositivo, botón Compartir). Imagen de vista previa `public/og-orbe.jpg` declarada a mano (`OG_IMAGE` en `lib/legal.ts`; al cambiarla, subir el `?v=` para que las redes no enseñen la anterior): si una página define su propio `openGraph`, debe incluir `images: [OG_IMAGE]` o se pierde la miniatura. Es una captura de un HTML con dos pantallas de la app (datos de `buildDemo`) y Orbi.

## Moneda (EUR / ARS / USD)

- `Settings.moneda` (por defecto `EUR`). `setMoneda()` en `lib/finance.ts` cambia los formateadores globales; se llama en cada render de `FinanzasApp` con `real.settings.moneda`. Para etiquetas usar `sim()` (nunca «€» fijo) y `retenciones()` para IRPF/Ganancias y Seguridad Social/Aportes.
- Monedas en `MONEDAS` (`lib/finance.ts`): USD usa locale es-AR para que salga `US$ 1.250,50` con coma decimal, como el resto de la app.
- Nube: `profiles.moneda` (migraciones `20261129000000_profiles_moneda.sql` y `20261130000000_profiles_moneda_usd.sql`). `upsertTolerant` en `hooks/use-cloud.ts` quita columnas que la base aún no tiene (PGRST204) para no parar la sincronización.

## Seguridad

- Informe del pentest en `SEGURIDAD.md`. Cabeceras (CSP, X-Frame-Options, Permissions-Policy) en `next.config.ts`: si se añade un servicio externo (analítica, pagos, fuentes de Google…), hay que añadirlo a la CSP o se bloqueará.
- Recordatorios: solo endpoints de FCM, Mozilla, Microsoft y Apple (SQL `orbe_push_endpoint_ok` y `PUSH_HOST` en el cron); enlaces de avisos siempre internos.
- Antes de dar por buena una migración con funciones, probarla en PGlite (había un banco de pruebas en el scratchpad de la sesión del 23/11/2026).

## Perfil (cuenta, ajustes y copias)

- Una sola pantalla como la de IRONLOG, a petición del usuario (2026-12-27): tarjeta con portada y cifras, y grupos de filas que abren cada ajuste en una hoja (`hoja.tsx`; desde abajo en móvil, centrada en escritorio). Sustituye a «Tu cuenta» y «Ajustes».
- La hoja abierta es `seccion` en `finanzas-app.tsx`; `goSection("datos")` va a Perfil con esa hoja abierta. Los diálogos de fijos, categorías y confirmaciones son de `Sheet`: mientras hay uno, la hoja se esconde (`tapada`) y vuelve al cerrarlo (dos diálogos modales a la vez se pelean por el foco).
- Foto de perfil como en IRONLOG (`foto-perfil.tsx`): se encuadra, se reduce a 256 px JPEG y se guarda como data URL en `settings.avatar` (columna `profiles.avatar`, migración `20261227000000_profiles_avatar.sql`). `isAvatar` solo admite `data:image/jpeg;base64,…` de hasta 100.000 caracteres, igual que el `check` de la base.
- Columnas que la base aún no tiene (`missingCols` en `lib/cloud-rows.ts`): se detectan al bajar filas o al fallar una subida; su valor se queda en el dispositivo, no lo borra lo que baja y se sube solo al existir la columna.

## Pantalla de entrada

- Diseño copiado de la de IRONLOG a petición del usuario (relieve suave: utilidades `neu-*` y `acceso-medidas` en `globals.css`, solo para esta pantalla), en índigo y con Orbi en el panel de escritorio. Como Orbe entra sin contraseña, son dos pasos: correo y código. La lógica está en `useLoginForm` (`account-card.tsx`), compartida con la tarjeta de «Tu cuenta».
- `LoginGate` (`components/finanzas/login-gate.tsx`) se muestra si hay nube, no hay sesión y no se eligió «sin cuenta» (`orbe.cuenta=local`). Al pasar de tener usuario a no tenerlo (cerrar sesión/borrar cuenta) se borra `orbe.cuenta` y vuelve a salir. El efecto de bienvenida/tutorial espera a que se cierre (`gate` en sus dependencias).
