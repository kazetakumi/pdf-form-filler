# Vite + React over Next.js

The app uses Vite + React as a pure static SPA rather than Next.js. Next.js was the initial framework candidate, but every subsequent decision (localStorage persistence, no auth, no API routes, anonymous sessions) eliminated the need for a server. Keeping Next.js would add SSR configuration, server component concepts, and deployment complexity for zero benefit. A future reader might assume Next.js is the natural React choice — it isn't here, because there is no server-side work to do.
