# Next.js + React SSR Study Template (TypeScript)

This is a learning template focused on SSR concepts using Next.js App Router.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## What to Learn Here

1. `app/page.tsx` is a Server Component by default.
2. `components/Counter.tsx` and `components/ClientClock.tsx` are Client Components (`"use client"`).
3. `lib/serverData.ts` runs only on the server (`server-only` import).
4. `app/api/time/route.ts` shows how route handlers return JSON.
5. `lib/labApi.ts` shows server-to-server API calling template.
6. `app/login/page.tsx` + `app/api/auth/login/route.ts` shows login, cookie, and permission storage flow.

## Suggested Study Steps

1. Reload `/` and inspect `View Source` to confirm content exists in HTML.
2. Click links between `/`, `/about`, and `/ssr-lab` to observe client-side navigation.
3. Click `Refresh via /api/time` to see client fetch behavior after hydration.

## Core File Map

```text
app/layout.tsx          Root layout + metadata
app/page.tsx            Home page (Server Component)
app/about/page.tsx      About page (Server Component)
app/ssr-lab/page.tsx    Request-time SSR behavior example
app/login/page.tsx      Login page (client form + server API)
app/permission-lab/page.tsx LocalStorage permission viewer
app/api/time/route.ts   Route handler
app/api/auth/login/route.ts Login proxy route (set cookies on server)
components/Counter.tsx  Client Component (state/event)
components/ClientClock.tsx Client fetch example
components/LoginForm.tsx Login form component
lib/serverData.ts       Server-side data factory
lib/labApi.ts           Server-side call to external API
lib/authApi.ts          Server-side login API caller
lib/authTypes.ts        Shared auth/permission types
```

## Configure External API

Copy `.env.local.example` to `.env.local`, then adjust values:

```bash
LAB_API_URL=https://localhost:7166/api/Lab/LabTest
LAB_SYSTEM_CODE=Dycor
LAB_PLATFORM_UUID=Roc10864108035
LAB_API_ALLOW_SELF_SIGNED=false
```

If local API uses a self-signed certificate, set:

```bash
LAB_API_ALLOW_SELF_SIGNED=true
```

Use this only in local development.

### Login API env

```bash
AUTH_API_URL=https://localhost:7166/api/Authenticate/Login
AUTH_SYSTEM_CODE=DycorWeb
AUTH_PLATFORM_UUID=Roc10864108035
AUTH_API_ALLOW_SELF_SIGNED=true
```

## Login Data Storage (this template)

1. `accessToken` cookie: set by `app/api/auth/login/route.ts` (HttpOnly).
2. `refreshToken` cookie: set by `app/api/auth/login/route.ts` (HttpOnly).
3. `auth.permissions` localStorage: menu permissions array.
4. `auth.permissionVersion` localStorage: permission version number.
