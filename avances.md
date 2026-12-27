# Orbe · Registro de avances

Diario del proyecto: qué se hizo cada día, qué entró nuevo en la app y por qué. Sirve para recordar cuándo se implementó cada cosa y para contar cómo ha evolucionado Orbe.

- **Fuentes**: el historial de git (`git log`), `memory.md` y las sesiones de trabajo. Lo anterior al 18 de noviembre de 2026 no tiene registro.
- **Otros documentos**: estado técnico en `memory.md`; ideas y próximos pasos en `Mejoras_Futuro.md`.
- **Cómo mantenerlo**: al acabar cada sesión, añadir una entrada al final con la misma estructura (ver plantilla abajo).

---

## Línea de tiempo

| Fecha | Hito |
|---|---|
| 18 nov 2026 | «Mis Finanzas»: primera versión en un solo archivo HTML |
| 19 nov 2026 | Reconstruida en Next.js con shadcn/ui |
| 22 nov 2026 | Nace **Orbe**: rediseño, logo, apertura, trabajo y nóminas, gastos hormiga, Orbi, bienvenida, horario por turnos, nube con Supabase, base de datos relacional, correos propios y documentación |
| 27 dic 2026 | Rediseño completo: claro, minimalista y en índigo; nueva pantalla de entrada |

### Orbe en cifras (22 nov 2026)

| | |
|---|---|
| Pantallas | 10 secciones (Inicio, Análisis, Movimientos, Presupuestos, Ahorro y metas, Gastos hormiga, Trabajo, Nóminas, Más, Ajustes) + Privacidad |
| Tablas en la base de datos | 11 (+ 3 vistas de análisis) |
| Pasos del tutorial de Orbi | 12 |
| Preguntas de la bienvenida | hasta 6 (todas opcionales) |
| Código | ~10.500 líneas de TypeScript |
| Commits | 20 |
| Comprobaciones de la base de datos | 29 (PGlite, imitando Supabase) |

---

## 18 de noviembre de 2026 · «Mis Finanzas» · `0d08746`

Primera versión: una página HTML autónoma (`public/mis-finanzas.html`) con ingresos, gastos, presupuesto, metas y ajustes, guardando en el navegador.

## 19 de noviembre de 2026 · A Next.js · `6cc9da6`, `41f62ca`

- Proyecto Next.js con shadcn/ui.
- La app se reconstruye con componentes: resumen (ticket del mes, fijos pendientes, regla 50/30/20, gasto por categoría, gráfico de 6 meses), movimientos con filtros, presupuesto, metas y ajustes (categorías, fijos, CSV/JSON, borrar datos). Misma clave de almacenamiento que la versión HTML: no se pierde nada.

## 22 de noviembre de 2026 · Nace Orbe

Un día de trabajo largo: de una app de gastos a una app de finanzas completa, con cuenta en la nube.

### Rediseño, trabajo y nóminas · `de8cb79`

- Paleta del usuario (turquesas) con referencia visual «Finora Finance»: tarjeta de saldo, accesos rápidos, barras de 7 días, actividad reciente, navegación con botón central «+».
- Nombre **Orbe** y logo (anillo luminoso con barras); apertura animada.
- **Trabajo**: jornadas, calendario, semanas, horas extra, precio por hora.
- **Nóminas**: bruto, IRPF, Seguridad Social y neto; resumen anual.
- **Gastos hormiga**: detección, proyección anual y equivalencia en horas.
- Instalable (PWA) y sin conexión. Publicada en GitHub.

### Orbi · `4c97854`

Asistente animado (robot original) con tutorial guiado de 12 pasos en burbujas, consejos según la pantalla y reacciones a lo que haces. Órbita animada en las tarjetas y saldo con conteo.

### Pulido como en IRONLOG · `4f442f1`, `1275e8e`, `05fb578`

- Cambio de tema con círculo que se expande desde el botón.
- Escritorio: barra lateral, sin títulos duplicados, importes con la tipografía buena, calendario a tamaño razonable.
- Smooth scroll con Lenis.

### Bienvenida y turnos · `6a94965`, `2f8267b`

- Formulario de bienvenida no invasivo (hoja con Orbi): nombre, cobro, sueldo, jornada, saldo, objetivo y ahorro; aplica todo (recordatorio de nómina, meta, tarjeta de ahorro del mes).
- Horario por turnos rotativos (ciclos de 1 a 4 semanas), pensado para el horario real del usuario.

### Nube · `7f2cda1` … `6d1ba6a`

- Cuenta opcional con Supabase: entrar con código por correo, sincronización, borrar cuenta, página de privacidad.
- Publicada en Vercel (https://moneycare-five.vercel.app) por el usuario; correo con Brevo (`soporte.moneycare.orbe@gmail.com`).
- Imágenes de perfil de Orbe para el correo de soporte.

### Base de datos completa · `d7d9415`, `a296bb4`

- Esquema relacional de 11 tablas con RLS, validaciones, borrado lógico, vistas de análisis y tiempo real.
- Sincronización por filas (solo lo que cambia, mezcla sin conflictos por fila, migración automática del formato antiguo).
- Correo de cada usuario en `profiles.email`.
- Probado con PGlite: 29 comprobaciones.

### Correos y esperas · `bc40adb`, `15af625`

- Correos de inicio de sesión y bienvenida con diseño propio, Orbi y saludo por nombre.
- Esqueletos de carga y spinners.
- Documentación completa del proyecto (este archivo, `memory.md`, `Mejoras_Futuro.md`, `README.md`).

### Teclado del móvil

- Al escribir en el móvil, el teclado tapaba los campos. Ahora los diálogos y la hoja de bienvenida se colocan en la zona visible encima del teclado (`components/keyboard-aware.tsx`, `visualViewport`), el campo activo se centra solo y en Android la página encoge con el teclado (`interactiveWidget: resizes-content`).

### Cuenta en la bienvenida

- Nuevo paso «¿Dónde guardamos tus datos?» en el formulario de bienvenida: crear cuenta con el correo (código verificado sin salir del formulario) o seguir sin cuenta, con aviso de que los datos quedan solo en el dispositivo y de que pueden subirse a la nube más adelante desde «Más». No aparece si ya hay sesión.

## 23 de noviembre de 2026 · Recordatorios

- **Aviso de correo enviado**: al pedir el código aparece una notificación emergente con el correo y el consejo de mirar en spam (Más y bienvenida).
- **Notificaciones push** con la app cerrada: fichar al acabar el turno, día de cobro, fijos, resumen diario (a la hora elegida y solo si no has apuntado nada) y semanal, y «Orbi te echa de menos» tras 3 días sin entrar. Tarjeta «Recordatorios» en Más con prueba y próximos avisos. Funciona sin cuenta; los avisos no llevan importes.
- Servidor: `app/api/push/cron` + `pg_cron` en Supabase; los secretos en `orbe_private.config` (archivo privado fuera de git). 11 comprobaciones nuevas en PGlite.

### Horarios sencillos, calendario de colores y menú

- **Tu semana** arriba en Trabajo: toca un día y elige Libre 🟢, Trabajo 🔴 o Cubro a alguien 🟡 con tus turnos habituales en botones, y añade una nota. Lo pasado queda fichado y lo futuro previsto.
- **Planificar la semana entera** a toques («Igual que la semana anterior»), para horarios que cambian cada semana sin patrón. El horario rotativo queda como opción secundaria.
- **Calendario de colores** (intenso = fichado, suave = previsto) con marca de nota.
- **Menú lateral** (tres rayas arriba a la derecha) con Tu dinero, Trabajo y App; la barra inferior lleva Movimientos en lugar de «Más».
- **Icono de nube**: verde con ✓ si está guardado en la nube, rojo con ! si no.
- Base de datos: `20261126000000_work_week_plans.sql` (semanas planificadas, «cubre» y notas), con sincronización de borrados de horarios.

### Personalidad: shader, cristal, isla dinámica y apertura nueva

- **Shader «Silk»** (WebGL1, sin librerías; `components/silk-shader.tsx`) de fondo en toda la app, a toda intensidad en la tarjeta del saldo y en la apertura.
- **Glassmorphism**: tarjetas, cabecera, barras, menú y diálogos translúcidos con desenfoque.
- **Isla dinámica** (`components/dynamic-island.tsx`, `lib/notify.ts`): todos los avisos salen como una píldora que se expande desde arriba; mini píldora «Guardando» al sincronizar.
- **Apertura nueva**: línea de crecimiento dorada, monedas de luz, rejilla en perspectiva, «Ahorra · Planifica · Crece» → logo → «Tu futuro, en órbita», salida en iris.
- Menos texto en Inicio y entrada escalonada de tarjetas.

### Turnos rotativos en «Tu jornada»

- La ficha ahora pregunta **Horario fijo o Turnos rotativos**. Con turnos: tus turnos tipo (Mañana, Tarde, Noche… a un toque), horas de contrato a la semana y cuándo cuentan las extras («alargo mi turno» o «paso de mis horas semanales»), con acceso directo al cuadrante.
- Las horas extra se calculan con esa regla; los turnos tipo aparecen primero al marcar un día o planificar una semana.
- «Fichar hoy» sin cuadrante abre el día en «Trabajo» para elegir el turno.
- Base de datos: `20261127000000_work_turnos.sql` (ejecutada).

### La cuenta, lo primero al abrir

- Al abrir la app sin sesión aparece **«¿Entras con tu cuenta?»**: «Iniciar sesión o crear cuenta» (correo + código) o «Continuar sin cuenta» (con el aviso de que los datos se quedan en el móvil).
- Antes estaba al final del formulario y solo lo veían los usuarios nuevos. Ahora sale a todo el que no tenga sesión y no haya elegido «Continuar sin cuenta» (`orbe.cuenta = local`); si ya tiene el perfil hecho, sale solo esa pregunta.

### Iniciar sesión sin bucles al copiar el código

- En el móvil, al salir a copiar el código del correo, el sistema cerraba la app y al volver empezaba de cero. Ahora el correo pendiente se guarda en el dispositivo (`lib/pending-login.ts`, caduca en 1 hora) y al volver la app abre directamente «escribe el código», sin la animación de apertura.
- Botón **Pegar** junto al código (en el formulario y en Cuenta y nube).

### Formulario de intereses y Inicio personalizado

- Nuevo paso **«¿Qué te interesa más?»** (gastos, ahorro, horas y turnos, nóminas, gastos hormiga, presupuestos; varios a la vez).
- Inicio se adapta: los accesos rápidos siguen el orden de tus intereses y la tarjeta de Trabajo solo sale si trabajas o te interesan las horas.
- El formulario vuelve a salir una vez a quien lo hizo sin intereses (clave `orbe.onboard2`). Si ya elegiste «Continuar sin cuenta», no se vuelve a preguntar por la cuenta.
- Base de datos: `20261128000000_profiles_intereses.sql` (ejecutada).

### Campaña audiovisual «Orbe con Orbi» (carpeta `video Orbi/`)

- Seis vídeos con Orbi de protagonista: presentación oficial, tutorial, anuncio de horas extra, vertical de gastos hormiga, funcionalidades y pieza de marca, con adaptaciones 16:9, 9:16 y 1:1 (12 MP4 en total), subtítulos SRT, miniaturas, guiones y storyboards.
- Hechos con HyperFrames a partir de capturas reales de la app, el shader Silk y el SVG original de Orbi; voz local con Kokoro (em_alex) y música original «Órbita» compuesta en código.
- Todo se regenera desde `video Orbi/07_Proyectos_Editables/motor/` (ver su README). La llamada a la acción es «Pruébala gratis» + la web: la app aún no está en Google Play.

### Textos legales y derechos de autor

- Nuevas páginas **Aviso legal** (`/aviso-legal`) y **Términos de uso** (`/terminos`); **Privacidad y cookies** reescrita: responsable, proveedores (Supabase, Vercel, Brevo, servicio de notificaciones), transferencias, edad mínima de 14 años, derechos y cookies técnicas.
- Corregido un error de la política anterior: decía que sin cuenta nada sale del móvil, pero los recordatorios guardan su texto en el servidor.
- Aviso de que los cálculos (nóminas, IRPF, horas extra) son orientativos y no son asesoramiento.
- «© 2026 Jacob Meléndez. Todos los derechos reservados.» en el menú, en Más y en las páginas legales; aceptación de términos y privacidad en el paso de la cuenta.
- `LICENSE` privativo, `"license": "UNLICENSED"` en `package.json` y metadatos de autoría.
- `video Orbi/` fuera del repositorio (`.gitignore`) y del lint.

### Plan de la versión monetizable

- `Mejoras_Futuro.md` › «10. Versión monetizable: Orbe Pro»: freemium sin anuncios (lo actual sigue gratis), funciones Pro, precio orientativo, cobro con Stripe y Google Play, parte técnica, requisitos legales y fiscales y plan por fases. Solo es un plan: no se ha implementado nada.

### Scroll suave del escritorio arreglado

- Lenis pasa de una duración fija (se reiniciaba con cada giro de rueda y daba tirones) a `lerp`, y con `allowNestedScroll` las zonas con scroll propio (desplegables, tablas, diálogos) se mueven ellas en vez de la página, que era lo que hacía parecer que el scroll se quedaba pegado.
- El fondo animado de pantalla completa se dibuja a media resolución y a ~30 fps (`SilkShader lite`), y en escritorio las tarjetas ya no desenfocan el fondo (`lg:backdrop-blur-none`): menos trabajo para la GPU mientras se desplaza.
- Seguía a tirones: en escritorio se quita Lenis y se usa el scroll suave nativo de Chrome, que no depende de JavaScript. Medido en Chrome con la gráfica real (Radeon 780M integrada, la que usa Chrome en el portátil): 144 fps sin fotogramas largos. La cabecera desenfoca menos y el menú lateral ya no desenfoca.

### Enlace para compartir: página de descarga e imagen de vista previa

- Nueva página **`/descargar`**: botón para instalar la app (o abrirla), pasos para Android, iPhone y ordenador, botón «Compartir» (menú de compartir del móvil o copiar enlace) y lo que hace Orbe.
- Imagen al compartir (`public/og-orbe.jpg`, 1200 × 630, con capturas reales y Orbi) y etiquetas Open Graph y Twitter en toda la app (`OG_IMAGE` en `lib/legal.ts`, `metadataBase` en el layout).

### Pesos argentinos

- Nuevo ajuste **Moneda** (Euro € o Peso argentino $) en Ajustes y en la bienvenida (paso del nombre). Todos los importes se muestran y se escriben con su formato (`$ 1.250.000,50`); cambiarla no convierte lo apuntado.
- Con pesos, la nómina habla de **Ganancias** y **Aportes** (jubilación, obra social y PAMI) en vez de IRPF y Seguridad Social, y Orbi no menciona la renta española.
- La cifra del saldo encoge si el importe es muy largo. El límite de gastos hormiga pasa a $ 10.000 al cambiar a pesos si seguía en el de euros.
- Modelo: `Settings.moneda` (`loadAll`, `toRows`/`fromRows`, ida y vuelta comprobada) y migración `20261129000000_profiles_moneda.sql` (ejecutada). La sincronización ya no se para si falta una columna nueva.

### Dólares estadounidenses

- Tercera moneda: **Dólar estadounidense** (`US$ 1.250,50`, con «US$» para no confundirlo con el peso). En la nómina habla de «Impuestos» y «Aportes» en general.
- En Ajustes las monedas van en lista y en la bienvenida en tres botones (Euro, Peso arg., Dólar).
- Migración `20261130000000_profiles_moneda_usd.sql` (ejecutada).
- La moneda no se encontraba (solo estaba en Ajustes y copias): ahora está también en **Cuenta y preferencias** y en el menú hay una entrada **Moneda** que lleva directo a ella (`components/finanzas/moneda-picker.tsx`).

### Pentest y endurecimiento · ver `SEGURIDAD.md`

- Revisión a fondo de la base de datos (como anónimo, en producción), la API, la web y el código: nadie puede leer ni tocar datos de otro.
- Corregido: recordatorios que aceptaban cualquier URL y textos/enlaces sin límite y se podían pisar conociendo el endpoint (migración `20261201000000_push_hardening.sql`, ejecutada y comprobada en producción, probada antes en PGlite con 20 casos), CSP y anti-clickjacking, notificaciones que podían abrir otra web, fórmulas en el CSV y `shadcn` en dependencias de producción.
- Al cerrar sesión se suelta la suscripción de avisos de ese navegador para que siga funcionando sin cuenta.

### Escritorio con una sola barra lateral

- En escritorio desaparece el botón ☰ (era un segundo menú lateral redundante). La barra lateral fija gana **Modo oscuro/claro** y **Ayuda**; cuenta, moneda, recordatorios y Orbi están en «Cuenta y preferencias». En móvil y tablet el ☰ sigue igual.

### Cabecera de escritorio tipo «isla dinámica»

- En escritorio la cabecera es una píldora oscura flotante y centrada (título de la sección y la nube), en vez de una franja que no llegaba a los bordes. Los avisos de la isla dinámica bajan justo debajo de ella. En móvil, sin cambios.

### Pantalla de entrada (inicio de sesión)

- Sin sesión, la app queda detrás de una pantalla completa con Orbi: **Iniciar sesión o crear cuenta** (correo y código, reutiliza `LoginForm` de `account-card.tsx`) o **Continuar sin cuenta** (se recuerda en el dispositivo). Componente `components/finanzas/login-gate.tsx`.
- Al **cerrar sesión** o borrar la cuenta se vuelve siempre a esta pantalla. Sin cuenta, en «Cuenta y nube» hay «Salir a la pantalla de inicio».
- El formulario de bienvenida y el tutorial esperan a que se cierre la pantalla de entrada; el paso de la cuenta ya no se repite en la bienvenida.

---

## 27 de diciembre de 2026 · Rediseño completo

### Aspecto nuevo: sencillo y minimalista

- Toda la app cambia de cara a partir de una referencia del usuario: fondo perla claro y quieto, tarjetas blancas muy redondeadas, un solo color de acento (índigo) y la cifra importante bien grande. Modo oscuro incluido. Se van el shader, el cristal y la paleta turquesa.
- **Inicio** más corto: saldo con la semana desplegable (flecha bajo la tarjeta), cuatro botones grandes, trabajo, **Próximos pagos** con cuánto falta para cada uno y un botón ✓ para apuntarlo, y los últimos movimientos. Se quita la tarjeta de consejo: los consejos ya los da Orbi.
- Barra inferior flotante con el «+» en el centro, barra lateral clara en escritorio y Orbi en la cabecera en móvil (antes tapaba cifras).
- Análisis, Movimientos, Presupuestos, Metas, Trabajo, Nóminas, Ajustes, formularios, tutorial, apertura, `/descargar` e iconos de la app con el mismo estilo. El calendario conserva sus colores (rojo trabajo, verde libre, amarillo cubro).
- Colores de ingresos (verde) y gastos (índigo) iguales en toda la app y validados para daltonismo.

### Pantalla de entrada como la de IRONLOG

- Mismo diseño en relieve, adaptado a Orbe: logo en su baldosa, «Iniciar sesión o crear cuenta» y «Continuar sin cuenta» y, dentro, correo y código sin contraseñas, con pegar, reenviar y cambiar de correo a un toque. En escritorio, panel con Orbi. Cabe sin desplazarse en móviles pequeños y en horizontal.

### Imagen de compartir y correos en índigo

- Nueva `public/og-orbe.jpg` con la app actual en dos móviles y Orbi.
- Los dos correos (código y bienvenida) con el estilo claro de la app: tarjeta blanca, código en lavanda y botón índigo. Logo nuevo en `public/email/logo-indigo.png`; el antiguo se queda para los correos ya enviados.
- Plantillas pegadas en Supabase por el usuario el mismo día.

### Perfil: cuenta, ajustes y copias en un solo sitio

- Como en IRONLOG: tu tarjeta arriba (nombre, cuenta, moneda y tres cifras) y debajo filas agrupadas (Tu cuenta, Tu dinero y tu trabajo, Preferencias, Tus datos, Orbe), cada una con su valor a la vista. Al tocar una se abre su hoja, que sube desde abajo en el móvil.
- Se juntan «Tu cuenta» y «Ajustes y copias»; los enlaces antiguos a `#ajustes` siguen funcionando. El menú ☰ y la barra lateral quedan más cortos.

### Foto de perfil

- Como en IRONLOG: al tocar tu círculo en Perfil eliges una foto y la encuadras (arrastrar, deslizador, pellizco o teclado). Con foto puesta, un menú permite verla, cambiarla o quitarla. También sale en la cabecera de Inicio y en el menú ☰.
- Se guarda reducida y sin los datos ocultos de la original, y viaja con la cuenta y con las copias. Privacidad actualizada.
- Sincronización: si a la base le falta una columna nueva, lo que baja de la nube ya no borra ese dato del dispositivo.
- Pendiente del usuario: ejecutar `20261227000000_profiles_avatar.sql` en Supabase para que la foto llegue a sus otros dispositivos. **Hecho** el mismo día.

### Vuelve la apertura, en índigo

- El rediseño la había dejado en un logo de un segundo. Vuelve la original: seda en movimiento, gráfico de ahorro que sube, monedas de luz, «Ahorra · Planifica · Crece», el logo que se dibuja y la salida en círculo hacia la pantalla de entrada. Sale una vez por sesión y se salta con un toque.
- En la primera carga el gráfico se quedaba parado: compilar la seda bloqueaba la página casi 1 s. Ahora se compila en segundo plano y entra con un fundido, y el logo sigue el reloj de la animación. Probado con la compilación de producción a 390 y 1440 px.

### Orbi, en índigo

- Mismo dibujo, con el anillo, la luz, los ojos y el propulsor en índigo (`components/finanzas/orbi.tsx`; el SVG de `marca/` y `orbi-svg.mjs` de los vídeos llevan los mismos colores: cambiar los tres a la vez).
- Regeneradas con el nuevo Orbi: `marca/perfil-orbi`, `public/email/orbi.png` (mismo nombre, no hay que volver a pegar las plantillas) y `public/og-orbe.jpg` (`?v=3`).

### Imágenes de perfil del correo en índigo

- `marca/perfil-logo` (el logo actual) y `marca/perfil-orbi` (Orbi sobre índigo), en SVG y PNG de 1024 px. Pendiente del usuario: subir la que prefiera como foto de la cuenta de Gmail de soporte.

### Vídeos en índigo

- Los 12 vídeos de la campaña, rehechos con los colores y la tipografía de la app y con pantallas nuevas (24 capturas que ahora saca `capturas.mjs`). Voz, música y guiones, los mismos. La versión turquesa queda guardada en `video Orbi/_Version_turquesa/`. Los 12 pasan la validación y se han mirado entre 8 y 12 fotogramas de cada uno.
- Repetidos después con Orbi en índigo, uno detrás de otro (con dos tandas a la vez había fallado uno). La copia para Google Play también está actualizada.

### Documentación al día

- README con el Inicio, el Perfil, la foto y los recordatorios actuales, y lo pendiente en `memory.md`.

---

## Plantilla para nuevas entradas

```
## <día> de <mes> de <año> · <título corto>

### <cambio> · `<commit>`

- Qué se hizo y por qué, en lenguaje sencillo.
- Qué queda pendiente (si algo).
```
