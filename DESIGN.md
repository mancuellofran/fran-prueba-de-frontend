# Notas de diseño

## Contexto

El punto de partida funcionaba y el smoke test pasaba, pero no estaba listo para que
una persona no técnica publicara en la tienda en vivo decenas de veces al día desde el
teléfono. El trabajo se enfocó en cinco necesidades que se desprenden del README:
robustez, UX mobile clara, una decisión humana explícita antes de publicar, poder
revertir rápido, y cerrar el agujero de seguridad del HTML generado por IA.

## Qué cambié

### Seguridad
- **Sanitización del HTML en dos capas, con una sola política.** El modelo genera HTML
  que se inyecta con `dangerouslySetInnerHTML` y se guarda en la tienda: es un vector de
  XSS directo. Se sanitiza en el servidor al publicar (`lib/sanitize/server.ts`,
  `sanitize-html`, fuente de verdad de lo que llega a la tienda) y en el cliente antes
  del preview (`lib/sanitize/client.ts`, `dompurify`, defensa en profundidad). Ambos
  derivan del mismo allowlist (`lib/sanitize/policy.ts`), así lo que se previsualiza es
  lo que se publica (no hay drift entre sanitizadores). Allowlist conservador: sin
  `<script>`, sin handlers `on*`, sin `javascript:`/`data:`. Un detalle no obvio: DOMPurify
  trata `data:` en `img/audio/video` como seguro por default e ignora el `ALLOWED_URI_REGEXP`
  para esos tags, mientras que `sanitize-html` sí lo bloquea — la paridad preview/publish se
  cierra con un hook `uponSanitizeAttribute` que descarta `src`/`href` con `data:` en el
  cliente. Ambas capas están cubiertas por tests (`__tests__/sanitize.test.ts` server,
  `__tests__/sanitize-client.test.ts` cliente bajo jsdom).
- **Separación de privilegios entre lectura pública y escritura.** Las escrituras
  (publicar / restaurar) pasan exclusivamente por el `service-role key`, que vive solo en
  el servidor (`lib/supabase/server.ts`). La lectura de la tienda pública la hace un
  cliente `anon` (`lib/supabase/public.ts`), que solo puede `SELECT` gracias a la política
  RLS de lectura pública — el mismo rol que tendría un cliente real, ejercitando de verdad
  la política en vez de dejarla decorativa. La migración activa RLS: `SELECT` para
  `anon`/`authenticated`, pero insert/update/delete denegados a esos roles. Aunque se
  filtre la key pública, no puede modificar la tienda; lo peor que puede hacer es leer lo
  que ya es público. La migración además declara los `GRANT` de tabla de forma explícita
  (RLS solo se evalúa después del GRANT), así es portable y no depende de los privilegios
  por default del proyecto. Al `service_role` se le da solo `SELECT, INSERT` — sin
  `UPDATE/DELETE` — reforzando la inmutabilidad del historial también a nivel de permisos.

### Confiabilidad
- El stub falla ~10%. Generar, publicar y restaurar manejan el error y muestran un
  mensaje claro y no técnico en la página, con opción de reintentar. Las server actions
  devuelven un `ActionResult` tipado en vez de lanzar, así nunca cae en una pantalla
  blanca.
- Botones con estado de carga y deshabilitados durante la operación (evita doble envío).

### La generación (mock de IA más realista)
- El `lib/llm_stub.ts` original devolvía siempre `<h2>{prompt.slice(0,60)}</h2><p>Shop now.</p>`:
  reflejaba el prompt cortado a media palabra. Se leía como "la IA no funciona" y le daba al
  preview / la tienda contenido pobre que mostrar — un problema en una prueba de Front-End.
- Se enriqueció el mock para que **componga una landing creíble** a partir del prompt: eyebrow,
  titular (el tema, sin corte a media palabra), subtítulo, CTA y una lista de beneficios.
  Las propiedades que el resto del sistema necesita se mantienen intactas: **sigue siendo un
  stub local sin API keys**, **determinístico** (mismo prompt → mismo HTML; las variaciones se
  eligen por hash del prompt, no por azar), conserva el **~10% de "fallos"** que ejercita los
  error states, y el output siempre incluye `<section>` (el smoke test sigue verde). No es IA
  real: si se quisiera, el reemplazo sería detrás de la misma server action `generatePage`.
- El texto derivado del prompt se **escapa** antes de insertarlo, así un prompt con markup no
  rompe el HTML; el contenido igual pasa por los dos sanitizadores antes de previsualizar/publicar.

### Decisión humana antes de publicar
- Publicar abre un paso de confirmación en la propia página (estado de React), no un
  `confirm()` nativo. Es estilizable, traducible y cómodo en mobile. Restaurar una
  versión usa la misma confirmación.

### Revertir rápido (rollback)
- Modelo **append-only**: la última fila publicada es la que está en vivo. Restaurar una
  versión vieja re-publica una copia como fila nueva, dejando el historial inmutable y
  auditable (`source_version_id` registra de qué versión vino). La lista de versiones
  permite revertir con un par de toques.

### La tienda en vivo (la web que ven los clientes)
- El README describe el circuito completo: el fundador genera una landing y **la publica en
  la tienda en vivo**. El Studio (`/`) es el editor; faltaba el otro lado: la página pública
  que ve el cliente. Se agregó `/tienda` (`app/tienda/page.tsx`), un Server Component que
  renderiza la versión actualmente publicada — la fila más nueva — con su propio chrome de
  tienda (wordmark, marcador "Tienda en vivo", el contenido como héroe, hora de
  publicación) para que se lea como un sitio real y no como el admin.
- Es `dynamic = "force-dynamic"`: cada visita refleja la última publicación, sin caché que
  muestre algo viejo después de publicar o revertir. Lee vía el cliente `anon`
  (`getStorefrontPage`), así la tienda atraviesa la misma RLS que un cliente real.
- El HTML se **vuelve a sanitizar** en el servidor antes de inyectarlo (defensa en
  profundidad: aunque algo se haya guardado mal, no llega crudo al cliente).
- El círculo queda conectado desde el Studio: un link "Ver tienda en vivo" en el encabezado
  y un CTA "Ver en la tienda" en el aviso de éxito tras publicar/restaurar.

### UX mobile
- Layout de una sola columna; tap targets cómodos; `font-size` ≥16px en inputs para
  evitar el zoom de iOS; `viewport` configurado en el layout. Textos en español claro. El
  link "Ver tienda en vivo" del encabezado se oculta en pantallas chicas para no saturar el
  título; en mobile el acceso a la tienda queda en el CTA del aviso de éxito tras publicar,
  que es justo el momento en que el fundador quiere ir a verla.

### Diseño visual (editorial / premium)
- Dirección **editorial**, fundamentada en referencias (Awwwards typography, Swiss style,
  pairings de fuentes 2026): tipografía como protagonista, grilla, whitespace activo,
  paleta plana **sin gradientes**, hairlines en vez de sombras pesadas.
- Tipografías vía `next/font`: **Fraunces** (serif variable, eje óptico `opsz` alto para el
  look de alto contraste en titulares) + **Inter** (UI/cuerpo). Máximo 2 familias.
- Paleta plana en `@theme` (`app/globals.css`): papel hueso, tinta casi-negra, hairlines y
  **un único acento clay** con semántica precisa: marca la consecuencia "tienda en vivo"
  (confirmaciones irreversibles y el marcador "En vivo").
- Microinteracciones sobrias (hover, `active:scale`, `focus-visible`, entradas fade-up),
  todo bajo `prefers-reduced-motion`. El HTML generado se estiliza vía `.storefront` para
  que la landing mínima del stub se vea diseñada en el preview.

### Arquitectura
- Separación por responsabilidad: datos (`lib/live-pages/repository.ts`, única puerta a
  la DB), dominio (`lib/live-pages/types.ts`), orquestación (`app/actions.ts`, finas), y
  UI en componentes presentacionales (`app/components/`) manejados por un hook
  (`useStudio`). La vista no sabe de Supabase ni de async.
- **Tipos de DB generados, no escritos a mano.** `lib/supabase/database.types.ts` se genera
  con `supabase gen types typescript`; los clientes son `SupabaseClient<Database>` y el row
  type del repository se deriva del schema (`Database["public"]["Tables"]["live_pages"]["Row"]`).
  No hay casts ciegos (`as`): si una columna cambia en la DB, el mapeo deja de compilar.

## Qué decidí NO hacer (y por qué)

- **Sin login / pantalla de auth.** El README menciona "auth con row-level security" bajo
  *Stack*, describiendo a Supabase como herramienta; no pide construir autenticación. La
  necesidad real ("que una persona lo decida") se cubre con la confirmación explícita.
  RLS sí se implementó porque hace falta para cerrar la escritura anónima. Agregar login
  sería el siguiente paso natural si se quiere atribuir quién publicó.
- **CSS: Tailwind v4** (decisión revisada). Una primera versión usó estilos inline, pero
  los inline styles no permiten hover, `focus-visible`, transiciones, animaciones ni media
  queries — y en una prueba de Front-End el craft visual es el entregable, no scope creep.
  Se adoptó Tailwind v4 (config en CSS vía `@theme`, sin `tailwind.config.js`).
- **Sin ESLint/Prettier.** No suman valor al usuario y agregan config/dependencias; el
  README pide priorizar lo simple y funcionando.
- **Sin optimistic UI ni edición multi-página.** Fuera del alcance del problema actual.
- **Sin rate-limiting en `publishPage`.** Las server actions son endpoints públicos; un
  abuso por script podría inflar el historial. La UI ya evita publicaciones accidentales
  (confirmación + guard de doble-tap). Un límite real necesita infra (Redis/DB) y queda
  como siguiente paso.
- **Sin `import "server-only"` en el cliente de Supabase.** Daría un error de build si
  alguien lo importara desde el cliente, pero rompe el smoke test (que importa el grafo
  de acciones en un entorno no-RSC). La key igual no se filtra: Next quita las env vars
  sin `NEXT_PUBLIC` del bundle y el cliente se crea por llamada en el servidor.
- **`@supabase/ssr` removido.** Quedaba sin uso tras el refactor (era para manejo de auth
  por cookies).

## Riesgos y puntos a tener en cuenta

- **`.env.example`:** hay que tener `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` (lectura pública de la tienda) y
  `SUPABASE_SERVICE_ROLE_KEY` (escrituras, solo servidor). No pude editar el archivo por
  permisos del entorno.
- **Clientes Supabase creados por llamada** (sin singleton de módulo) a propósito: evita
  que importar el grafo de acciones dependa de env vars y rompa el smoke test.
- **`generatePage` quedó intacto** (firma y retorno) porque el smoke test depende de que
  devuelva un string con `<section>`. La sanitización ocurre al publicar/previsualizar,
  no al generar.
- **DOMPurify necesita DOM:** durante el SSR no hay, así que el sanitizador de cliente
  devuelve vacío en el servidor (falla cerrado). El preview solo tiene contenido tras una
  generación del lado del cliente, por lo que no hay desajuste de hidratación.

## Verificación

- `npm test` — smoke original + sanitización server y cliente (cliente bajo jsdom, solo en
  ese archivo) + server actions (18 en verde).
- `npm run build` — compila y prerenderiza; `jsdom` queda confinado a los tests (devDep, no
  entra al bundle del browser); `/tienda` queda como ruta dinámica.
- Probado contra un stack local de Supabase real: generar → confirmar → publicar →
  ver la página en `/tienda`, restaurar una versión vieja y verla reflejada en la tienda,
  y los caminos de error (stub que falla ~10%, escritura anónima rechazada por RLS).
