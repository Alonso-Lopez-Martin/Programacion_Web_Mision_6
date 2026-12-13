# Red de Astrofotografía Ciudadana

Misión 6 · Boss Final: Next.js — Web Development I.

Archivo abierto de ciencia ciudadana: aficionados a la astronomía publican sus astrofotografías junto con la telemetría de cada toma (equipo, exposición, escala Bortle) y las consultan en una galería filtrable por categoría. Es la evolución del Archivo de Ciencia Ciudadana de la M4, rehecho como aplicación **Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + TypeScript**, con su propio API en Route Handlers.

**URL de producción:** https://programacion-web-mision-6.vercel.app  
_(En esta versión desplegada las observaciones nuevas no se guardan: ver «Modo demo» en la sección «Datos».)_

## Cómo probarlo

Necesitas Node.js 20.9 o superior.

1. `npm install`
2. `npm run dev` y abre `http://localhost:3000`
3. `npm test` ejecuta la batería de tests (Vitest + React Testing Library).
4. `npm run build && npm start` para probar la versión de producción.

Qué probar:

- **Portada** (`/`): cifras reales del archivo y las últimas capturas.
- **Galería** (`/observaciones`): filtra por categoría (la URL cambia a `?categoria=...` y se puede compartir). Arriba aparece un registro corrupto de ejemplo bloqueado por Zod (ver «Datos»). Con una categoría inventada (`?categoria=marte`) se muestra un aviso y todas las capturas, igual que el API responde 400.
- **Ficha** (`/observaciones/<slug>`, p. ej. `/observaciones/saturno-desde-la-luna`): foto, telemetría, visor a tamaño completo, «Corregir datos» (edita título, categoría, lugar o notas) y borrado. Las migas muestran el título de la observación. Con una dirección inventada (`/observaciones/no-existe`) se ve la página 404 propia, y un enlace antiguo con el id técnico (`/observaciones/obs-1794338807231`) redirige (308) a la URL legible.
- **Publicar** (`/observaciones/nueva`): envía el formulario vacío para ver el resumen de errores; prueba un smartphone con 90 s de exposición para ver una regla cruzada. Al elegir una foto, se muestra su tamaño antes y después de comprimirla.

## Rutas y API

| Ruta | Tipo | Qué hace |
|---|---|---|
| `/` | Server Component estático (ISR) | Portada con estadísticas leídas del archivo; se regenera al publicar, corregir o borrar |
| `/observaciones` | Server Component | Galería; filtro con `searchParams` (`?categoria=`) |
| `/observaciones/[slug]` | Server Component | Ficha de una observación por su slug, `generateMetadata` (con URL canónica), `notFound()` y `permanentRedirect()` desde el id antiguo |
| `/observaciones/nueva` | Server Component + formulario cliente | Alta de observaciones |

| Endpoint | Respuestas |
|---|---|
| `GET /api/observations?category=` | 200 `{ observations, corruptedCount }` · 400 si la categoría no existe · 500 si el archivo está dañado |
| `POST /api/observations` | 201 + cabecera `Location` · 400 con `issues` por campo (JSON mal formado, validación Zod o `id` enviado por el cliente) · 413 si el cuerpo supera 2 MB (se cuentan los bytes que llegan, no solo la cabecera `Content-Length`) · 503 en modo demo |
| `GET /api/observations/[id]` | 200 · 404 si no existe · 409 con `code: CORRUPTED_RECORD` si el registro guardado está corrupto |
| `PATCH /api/observations/[id]` | 200 con la ficha corregida · 400 (campo no editable, cuerpo vacío, valor no válido o regla cruzada incumplida tras combinar) · 404 · 409 si el registro guardado está corrupto · 413 · 503 en modo demo |
| `DELETE /api/observations/[id]` | 204 sin cuerpo · 404 si no existía · 503 en modo demo |
| `GET /api/observations/[id]/image` | 200 con la imagen en binario (`image/webp`, `image/jpeg`…) · 404 · 409 si el registro está corrupto |

La propia app consume el API: el formulario hace `POST`, «Corregir datos» de la ficha hace `PATCH` y los botones de borrado hacen `DELETE`; las tarjetas cargan las fotos desde `/api/observations/[id]/image`. Las páginas leen los datos directamente en el servidor a través de `src/lib/observations/`, sin hacer peticiones HTTP a su propio servidor (un Server Component que llama a su propio API añade un viaje de red sin aportar nada).

Los dos `GET` de lectura (`/api/observations` y `/api/observations/[id]`) no los usa la interfaz: son el acceso de **datos abiertos** del archivo, para que otros proyectos de ciencia ciudadana puedan descargar las capturas validadas. Por eso devuelven solo la vista pública: sin correo ni teléfono, sin la imagen en base64 (va por su propio endpoint) y, de los registros corruptos, solo cuántos hay. El detalle de qué campos fallan se ve dentro de la app, en la galería renderizada en el servidor. Las respuestas incluyen el `slug` de cada observación, así quien consuma el API puede enlazar a su ficha pública.

**URLs legibles y API por id.** La ficha pública usa un slug derivado del título (`/observaciones/luna-de-sangre`); el API usa el id técnico, que nunca cambia. El slug lo asigna el servidor al crear (dentro de la cola de escritura, para que dos altas con el mismo título no choquen: `luna-de-sangre`, `luna-de-sangre-2`…), evita segmentos reservados como `nueva` y **es estable**: corregir el título con PATCH no lo cambia, así que los enlaces ya compartidos siguen funcionando. El cliente no puede enviarlo (el POST es estricto). Los registros corruptos no tienen un slug fiable y se abren por su id.

**Registros corruptos: 409 en todos los métodos.** Un registro guardado que no cumple el esquema existe (no es 404) y el servidor funciona (no es 500): lo que impide servirlo o corregirlo es su estado actual. Por eso `GET`, `PATCH` y la imagen responden igual, `409 Conflict` con `code: CORRUPTED_RECORD`, y la salida es purgarlo con `DELETE` (204). La respuesta sale de una sola función, `corruptedRecordResponse` en `lib/http.ts`.

El panel «Corregir datos» usa la respuesta del `PATCH` (la ficha ya normalizada por Zod): el aviso de éxito nombra el título tal como quedó guardado y, si se vuelve a abrir el formulario antes de que llegue el refresco, parte de esos datos.

**Por qué el PATCH solo edita cinco campos.** Corregir una errata en el título, recolocar una captura en otra categoría o completar las notas tiene sentido en un archivo ciudadano. La foto, la telemetría (equipo, exposición, Bortle, fecha) y los datos de contacto describen la toma original: cambiarlos sería publicar otra observación. El PATCH valida en dos pasos: primero los campos enviados (esquema parcial y estricto) y después el registro combinado completo, para que una corrección no pueda saltarse las reglas cruzadas. Por ejemplo, pasar a «cielo profundo» una toma de 15 s con Bortle 8 da 400.

## Estructura

```
data/observaciones.json        # archivo de datos (3 observaciones reales + 1 registro corrupto de ejemplo)
src/
├── app/
│   ├── layout.tsx             # layout raíz: fuentes, cabecera, fondo estelar
│   ├── page.tsx               # portada
│   ├── not-found.tsx          # 404 global
│   ├── error.tsx              # límite de error de la portada y del resto de páginas
│   ├── global-error.tsx       # último recurso si falla el propio layout raíz
│   ├── observaciones/
│   │   ├── layout.tsx         # layout anidado: cabecera de sección (migas + estado del archivo)
│   │   ├── @breadcrumbs/      # slot paralelo: el último elemento de las migas en cada ruta
│   │   │   ├── default.tsx · page.tsx (categoría) · nueva/page.tsx
│   │   │   └── [slug]/page.tsx # título real de la ficha
│   │   ├── error.tsx          # error de la sección, con «Reintentar»
│   │   ├── (galeria)/         # grupo de rutas: el loading.tsx solo afecta a la galería
│   │   │   ├── page.tsx
│   │   │   └── loading.tsx
│   │   ├── [slug]/page.tsx · not-found.tsx · error.tsx
│   │   └── nueva/page.tsx
│   └── api/observations/
│       ├── route.ts           # GET (lista) y POST
│       ├── [id]/route.ts      # GET, PATCH y DELETE
│       ├── [id]/image/route.ts
│       └── __tests__/         # tests de los Route Handlers
├── components/
│   ├── form/                  # ObservationForm + un fieldset por bloque, ErrorSummary, ImageDropzone...
│   ├── observations/          # tarjetas, ficha, filtro, sección de corruptos, estado vacío, borrado
│   ├── home/                  # bloques de la portada
│   ├── layout/                # cabecera, navegación, migas, pie
│   └── ui/                    # Button, Alert
├── hooks/                     # useCreateObservation, useUpdateObservation, useDeleteObservation
└── lib/
    ├── observations/          # ÚNICO acceso al archivo (server-only), importado como @/lib/observations
    │   ├── storage.ts         # lectura, escritura atómica en cola, errores propios
    │   ├── snapshot.ts        # instantánea en memoria invalidada al escribir
    │   ├── queries.ts         # lista, galería, ficha por slug o id, imagen
    │   └── mutations.ts       # alta (con slug único), corrección y borrado
    ├── revalidate.ts          # revalidatePath tras cada mutación
    ├── slug.ts · routes.ts    # slugs legibles y URL de cada ficha
    ├── schemas/observationSchema.ts  # esquema Zod compartido por formulario, API y datos guardados
    ├── api-client.ts          # llamadas del navegador al API propio
    ├── image/                 # compresión en el navegador y decodificación de data URLs
    └── catalog.ts · archive-stats.ts · http.ts · messages.ts · cn.ts
```

## Servidor y cliente

Todo es Server Component salvo lo que necesita estado, eventos o APIs del navegador:

| Componente cliente | Por qué |
|---|---|
| `form/ObservationForm` (+ `ImageDropzone`, `SubmitFeedback`) | React Hook Form, foco, `createImageBitmap` y canvas para comprimir |
| `observations/DeletableItem`, `DeleteObservationButton`, `ConfirmDelete` | Confirmación y borrado optimista con `useOptimistic` + `router.refresh()` |
| `observations/EditObservationPanel`, `EditObservationForm` | Formulario de corrección (React Hook Form) que envía solo los campos modificados |
| `observations/ImageLightbox` | Abre un `<dialog>` nativo con `showModal()` |
| `observations/FilterPendingHint` | `useLinkStatus` para indicar qué filtro se está cargando |
| `layout/NavLink` | Marca la sección actual con `usePathname` |
| `error.tsx`, `global-error.tsx`, `observaciones/error.tsx`, `observaciones/[slug]/error.tsx` | Los límites de error de Next son Client Components (comparten `layout/ErrorPanel`, que también declara `'use client'` porque mueve el foco con `useEffect`/`useRef`) |

El layout de `/observaciones` pinta una cabecera común (`layout/SectionHeader`, Server Component): las migas y el estado del archivo (capturas, países, categorías y registros bloqueados), que se actualiza con `router.refresh()` tras publicar, corregir o borrar. El estado (`layout/ArchiveStatus`) va en su propio `<Suspense>` y, si su lectura falla, se degrada a un aviso discreto: el `error.tsx` de `/observaciones` no envuelve al layout de su mismo segmento, así que un fallo ahí tumbaría toda la sección en lugar de dejar que cada página muestre su propio error con «Reintentar». El último elemento de las migas lo pone cada ruta en el **slot paralelo `@breadcrumbs`**: así la ficha muestra el título real y la miga de sección se define una sola vez (`layout/SectionBreadcrumbs`). La ficha y sus migas comparten la lectura con `cache()` de React. Los hooks de `src/hooks/` importan `client-only`: no son componentes y no necesitan `'use client'`, pero si alguien los importara desde un Server Component el build fallaría. Las tarjetas son Server Components y se pasan como `children` a `DeletableItem`, así el JavaScript del cliente se limita a los botones de borrado. El filtro de categorías son enlaces normales: funciona sin JavaScript.

## Datos

- Toda lectura y escritura pasa por `src/lib/observations/` (almacenamiento, instantánea, consultas y mutaciones por separado): escribe de forma atómica (archivo temporal + `rename`) y en cola para que dos peticiones a la vez no se pisen. La galería usa `getGallery`, que con una sola lectura devuelve la categoría pedida y el recuento de todas para el filtro.
- **Instantánea en memoria:** el archivo leído y validado se guarda en memoria mientras no cambie (se comprueba con un `stat`: ruta, fecha de modificación y tamaño) y se descarta al escribir. Una ficha o una imagen ya no vuelven a leer, parsear y validar todo el JSON en cada petición, el base64 de cada foto se decodifica una sola vez y una edición manual del archivo se detecta sola.
- Al leer, cada registro pasa por `safeParse` (`validateObservationsBatch`): los válidos se muestran y los corruptos aparecen en `CorruptedObservationCard` con la lista de campos que fallan.
- **Registro corrupto de ejemplo:** `data/observaciones.json` incluye a propósito `obs-corrupta-demo` (correo sin arroba, fecha imposible, Bortle 42…). Simula un dato heredado o editado a mano que nunca pasó por el formulario; el POST ya no admite datos inválidos, así que esta es la forma de ver la defensa de Zod. Se puede purgar desde la galería.
- La API pública nunca devuelve el correo ni el teléfono, y la imagen se sirve aparte para no incrustar cientos de KB en cada página.
- **Modo demo:** si el sistema de archivos es de solo lectura (despliegue en Vercel), el `POST`, el `PATCH` y el `DELETE` responden 503 con el mensaje «Modo demo: las observaciones no se guardan en esta versión online» y el formulario lo muestra sin perder lo escrito.

## Estrategia de caché

| Ruta | Render | Cuándo se actualiza |
|---|---|---|
| `/` | Estático (ISR), generado en el build | Bajo demanda tras cada POST, PATCH o DELETE; cada hora como respaldo por si el JSON se edita a mano |
| `/observaciones/nueva` | Estático | Igual que la portada (su cabecera de sección muestra el estado del archivo) |
| `/observaciones`, `/observaciones/[slug]` | Dinámico, en cada petición | Siempre al día: leen la instantánea en memoria, que es barata y se invalida al escribir |

Los Route Handlers que mutan llaman a `revalidateArchive()` (`lib/revalidate.ts`): `revalidatePath('/')` y `revalidatePath('/observaciones', 'layout')`, que cubre el layout con su cabecera, la galería y todas las fichas. En la pestaña que hizo el cambio, `router.refresh()` actualiza la vista actual sin esperar a otra visita. Lo comprobé con `next start`: tras un POST, la siguiente visita a la portada ya muestra la nueva cifra, y tras borrar desde la galería, volver a la portada con un enlace también la muestra actualizada.

## Imágenes

El usuario puede elegir fotos de hasta 4 MB. Antes de enviarla, `lib/image/compressImage.ts` la redimensiona a un máximo de 1600 px de ancho y la recodifica en WebP (o JPEG si el navegador no tiene codificador WebP), bajando la calidad si hace falta. El esquema rechaza en el servidor cualquier imagen que supere ~1,1 MB.

## Tests

`npm test` ejecuta Vitest:

- `lib/schemas/observationSchema.test.ts`: reglas de campo, reglas cruzadas con sus límites exactos, POST sin `id`, vista pública sin datos privados.
- `lib/slug.test.ts`: slugs sin tildes ni signos, longitud máxima, sufijos únicos y segmentos reservados.
- `lib/observations/observations.test.ts`: resolución por slug o id (con redirección), slug único al crear y estable al corregir, lectura, filtro, archivo dañado o inexistente, altas simultáneas, borrado, disco de solo lectura e instantánea en memoria (sin relecturas, invalidada al escribir o al editar el archivo por fuera), sobre una copia temporal del JSON.
- `app/api/observations/__tests__/`: códigos 200/201/204/400/404/409/413/500/503 de cada Route Handler (incluido un cuerpo de más de 2 MB enviado por stream sin `Content-Length`), que las mutaciones llaman a `revalidatePath` y que una categoría desconocida se cita recortada.
- `components/form/ObservationForm.test.tsx` (React Testing Library): resumen de errores con foco, salto al campo, errores devueltos por el servidor, modo demo y reintento.
- `components/observations/DeletableItem.test.tsx`, `EditObservationForm.test.tsx` y `EmptyGallery.test.tsx`: borrado optimista con rollback, corrección parcial (solo se envían los campos cambiados) y estados vacíos.

## Uso de IA

Para esta misión elegí el modo de **agente de código**: hice la M6 con Claude Code y yo iba de supervisor. La idea no era "que me lo haga la IA", sino montar algo parecido a lo que usa la Web Arena para corregirnos y aprovecharlo yo.

Monté un pequeño taller con dos agentes y yo en medio:

- Un **revisor** que puntúa el proyecto con la rúbrica de este enunciado y me devuelve una lista de fallos ordenada por puntos. Antes de fiarme de él lo calibré con mis entregas de la M1 a la M5 y el feedback real que me había dado la Web Arena, hasta que se quedó en unos 2 puntos de error. Me di cuenta de que tira a puntuar un par de puntos de más, así que sus notas las leía a la baja.
- Un **constructor**, que es el que escribe y cambia el código.
- **Yo**, que apruebo el plan, tomo las decisiones y voy pasándole al constructor los informes del revisor (filtrando lo que no me convence).

**Qué le pedí al constructor.** Que partiera solo de mi Archivo de Ciencia Ciudadana de la M4 (el formulario con Zod, la galería, los tests y mi `db.json` con mis fotos) más los estilos de la M5, y que dejara fuera el resto de mi web antigua. Que antes de tocar nada me propusiera un plan y lo aprobara yo. De ese plan, las decisiones las tomé yo: usar un registro corrupto fijo en el JSON para enseñar la defensa de Zod, quitar TanStack Query (con Server Components ya no hacía falta), el modo demo con 503 para Vercel y el nombre del proyecto. También le dije que arreglara lo que me habían marcado en la M4 (sobre todo las fotos de 4 MB en base64 y el foco en los errores) y que, después de cada cambio, dejara build, lint y tests en verde y me apuntara en un registro qué había hecho, qué dudas me dejaba y en qué se había equivocado.

**Dónde se equivocó la IA.** Fueron unas cuantas cosas; destaco las que más me hicieron pensar:

- La más curiosa: al principio, al entrar en una ficha que no existía, la web respondía **200** en vez de 404. El fallo era que el `loading.tsx` de la galería también envolvía la ficha, así que la respuesta empezaba a enviarse antes de que se ejecutara `notFound()`. Se vio probando la URL directamente. Se arregló metiendo el `loading` en un grupo de rutas que solo afecta a la galería.
- Los `error.tsx`: la primera versión usaba `reset` y había dudas de si tocaba `retry`. Comprobé que aquí va `retry`, porque vuelve a pedir los datos al servidor; `reset` solo repinta en el cliente y, como el fallo es leer el archivo en el servidor, con `reset` volvería a fallar igual.
- **Un fallo mío, no de la IA:** en una revisión el revisor dijo que sobraba un `'use client'` y le dije al constructor que lo quitara. En la siguiente revisión lo marcó como frágil, porque ese componente usa hooks. Lo devolvimos a su sitio, y a partir de ahí dejé de aplicar lo que decía el revisor sin comprobar antes si tenía razón.
- También pilló dos errores en mis propios datos de la M4: una foto marcada como PNG que en realidad era WebP, y que había puesto "Zaragoza, Castilla y León" cuando Zaragoza es de Aragón.

**Cómo lo supervisé.** Después de cada iteración volvía a pasar build, lint y tests en vez de fiarme del resumen del agente, y comprobaba que mis tres observaciones y sus fotos seguían intactas en el JSON. Calibrando el revisor vi en el registro que en una ronda había llegado a ver una nota real que no debía conocer, así que descarté esa prueba y le prohibí abrir esos archivos, dejándole solo los criterios. Y no todo lo que proponía lo apliqué: por ejemplo me pedía `generateStaticParams` para las fichas, pero como los datos cambian con cada alta o borrado habría servido fichas viejas, así que lo dejé fuera.

**Lo que no ha hecho la IA:** los commits, el despliegue y la versión final de esta sección (el borrador salió del registro de iteraciones y lo he reescrito yo).

## Seguridad

La validación con Zod en el cliente mejora la experiencia de uso, pero cualquiera puede saltársela, así que el servidor vuelve a validar cada `POST` con el mismo esquema (estricto: rechaza campos desconocidos como `id`) y también valida lo que lee del archivo. El correo y el teléfono se quedan en el servidor. Si la aplicación tuviera login, guardaría la sesión en una cookie `httpOnly` con `SameSite=Lax` y nunca en `localStorage`, que cualquier script inyectado (XSS) puede leer.

## Autopsia

1. **De Vite + TanStack Query a Server Components.** En la M4 la galería se descargaba en el cliente con `useQuery`. Ahora la carga la página en el servidor y, tras publicar o borrar, `router.refresh()` vuelve a pedir los Server Components. TanStack Query ya no aportaba nada y se quitó.
2. **Un esquema, tres usos.** `observationSchema.ts` define los campos una sola vez y genera el esquema del formulario (con licencia), el del POST (estricto y sin `id`) y el de los datos guardados (con `id`). Las reglas cruzadas son una función simple, `getAstrophysicalIssues`, en vez de los genéricos de la M4.
3. **Foco en el resumen de errores.** Al fallar el envío, el foco va al resumen (no al primer campo) para que el lector de pantalla lo lea entero; cada error es un botón que lleva a su campo con `setFocus`.
4. **Imágenes.** En la M4 se guardaban fotos de hasta 4 MB en base64. Ahora se comprimen en el navegador antes de enviarlas y se sirven como binario desde su propio endpoint.
5. **Límites de error con `retry`.** Hay un `error.tsx` en la raíz (portada), en `/observaciones` y otro propio en la ficha (que ofrece volver a la galería), además de `global-error.tsx`. Todos usan la prop `retry` de Next 16 y no `reset`: `retry` vuelve a pedir al servidor los Server Components del segmento, mientras que `reset` solo vuelve a pintar en el cliente lo que ya había. Como los fallos que se esperan aquí son de lectura del archivo en el servidor, `reset` repetiría el mismo error. Lo comprobé con el JSON roto: tras arreglarlo, «Reintentar» recupera la portada sin recargar.
6. **Sin `generateStaticParams` en la ficha.** Las observaciones cambian con cada POST, PATCH y DELETE. Prerenderizarlas obligaría a revalidar rutas tras cada cambio y, mientras tanto, podría servir una ficha ya borrada o sin corregir. Con tan pocas fichas y lecturas rápidas, el render bajo demanda es más simple y siempre está al día.
7. **404 real en la ficha.** El `loading.tsx` de la galería está en el grupo `(galeria)`: si envolviera también la ficha, la respuesta empezaría a enviarse antes de `notFound()` y el código de estado sería 200 en lugar de 404.
