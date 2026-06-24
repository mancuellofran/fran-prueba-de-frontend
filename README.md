# Storefront Studio (prueba técnica)

Storefront Studio le permite a nuestro fundador (no técnico) generar una landing page con
IA, previsualizarla y publicarla él mismo en la tienda en vivo. Hoy funciona y el smoke
test pasa.

Estamos por dejar que haga esto decenas de veces al día, desde su teléfono. Como empresa,
nunca publicamos nada en la tienda en vivo sin que una persona lo decida, y cuando algo
está mal, queremos poder arreglarlo rápido.

## Tu tarea (unas 3-4 horas)
Dejá esto listo para producción y que sea genuinamente bueno de usar para una persona no
técnica, a volumen. Abrí un **pull request** con tus commits y una breve explicación.
Completá `DESIGN.md`.

## Expectativas de implementación
Elegí la implementación más simple que funcione, respetando SOLID y buenas prácticas
básicas. Esto no es código enterprise: priorizá tener una solución funcionando lo antes
posible por sobre una arquitectura perfecta.

## Stack
Next.js (App Router), Supabase (Postgres + auth con row-level security), Vercel.

## Cómo correrlo
```bash
npm install
cp .env.example .env.local   # tus propios valores de proyecto Supabase
npm run dev                  # http://localhost:3000
npm test                     # smoke test (hoy en verde)
```
El modelo es un *stub* local (`lib/llm_stub.ts`), así que no hay API keys.
