# Migration Plan: Elona's Toys → Next.js (Responsive UI + PostgreSQL/Prisma + Firebase Auth)

**Goal:** Migrate the existing static HTML/JS Elona's Toys storefront into a Next.js App Router project with a responsive UI (Tailwind + lucide-react), PostgreSQL database via Prisma ORM, Firebase Auth (email/password + Google), the existing assets (icons/images), and `products.json` seeded into the database to exercise full product CRUD.

---

## Current context / assumptions

- Working repo root: `D:/0x Vaults` (branch `elonas-toys-website → elonas-toys-website/main`).
- Existing UI lives in `D:/0x Vaults/index.html`, `catalog.html`, `product-detail.html`, `about.html`, `delivery.html`, `watchlist.html`, with `app.js`, `style.css`, `products.json`, `assets/` (logo, icons, images).
- `products.json` contains 21 products (`store`, `ageBrackets`, `categories`, `products[]`), each product has `id`, `name`, `nameAr`, `price`, `ageBracket`, `category`, `stock`, `images[]`, `description`, `descriptionAr`, `details`.
- `index.html` already has inline Firebase SDK v10 config (placeholder apiKey) and an auth modal (Google + email/password) — these become the source of truth for Firebase credentials and auth UI.
- Python 3.11/3.15 and `uv`/`pip` exist, but this project is Node.js; Node.js ≥ 18 and npm must be available (verify before starting).
- Target: a NEW Next.js project created at `D:/0x Vaults/elonas-toys-web/` (do not mutate the existing static site; it stays as reference).
- "Questionable taste" implementer: every task below names exact file paths, copy-pasteable code, exact shell commands, and expected output — nothing is left to guesswork.

---

## Architecture / proposed approach

- **Framework:** Next.js 14+ App Router, TypeScript, Tailwind CSS, `src/` directory, import alias `@/*`.
- **Styling:** Tailwind for a design system mirroring `style.css` tokens (plum `#8E44AD`, gold `#F1C40F`, deep-purple dark mode `#1A0B2E`, 20px radius). Mobile-first: hamburger nav on < 768px, `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` product grids.
- **Icons:** `lucide-react` replaces all `assets/icons/*.png`/`*.avif` img tags; original PNG assets kept in `public/assets/` as fallback.
- **Database:** PostgreSQL (local or hosted) accessed through Prisma ORM (`@prisma/client` + `prisma` dev dependency). Schema: `User`, `Product`, `Order`, `OrderItem`.
- **Auth:** Firebase Client SDK (v10) in browser components for sign-in/sign-up (Google + email/password), persisted via `browserLocalPersistence`; a thin Next.js server helper validates the Firebase ID token for protected API routes. Env vars in `.env.local`.
- **Data flow:** `products.json` → Prisma seed script → database → Next.js Server Components / API Routes → UI. CRUD exercised via API routes + `curl` verification.
- **Process:** TDD per code task (failing test → implement → pass → commit), frequent small commits on feature branches off `main`.

---

## Step-by-step tasks

### Phase 0 — Prerequisites (verify before anything else)

#### Task 0.1 — Verify Node/npm availability
Expected: node ≥ 18, npm present.

```bash
node --version && npm --version
```
Expected output example: `v20.11.0` and `10.2.4` (anything ≥ 18 / ≥ 9 is fine).

#### Task 0.2 — Create Next.js project
```bash
npx create-next-app@latest elonas-toys-web --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --no-turbopack
cd elonas-toys-web
```
Accept all defaults when prompted. This creates `D:/0x Vaults/elonas-toys-web/`.

Verify dev server starts:
```bash
npm run dev
```
Expected: `Ready in ... - Local: http://localhost:3000`. Press `Ctrl+C` to stop. Commit: `git commit -m "chore: scaffold Next.js app"`.

---

### Phase 1 — Dependencies & environment

#### Task 1.1 — Install runtime dependencies
```bash
npm install @prisma/client lucide-react firebase clsx tailwind-merge
npm install -D prisma
```
Verify: `ls node_modules/@prisma/client node_modules/lucide-react node_modules/firebase` prints the three directories without error.

#### Task 1.2 — Initialize Prisma
```bash
npx prisma init
```
This creates `prisma/schema.prisma` and `.env` at project root.

Edit `.env` to set a PostgreSQL connection string (placeholder until a real DB exists):
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/elonas_toys?schema=public"
```
Also create `.env.local` with Firebase placeholders (to be filled from the existing `index.html` Firebase config):
```
NEXT_PUBLIC_FIREBASE_API_KEY="replace-from-index-html"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="replace-from-index-html"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="replace-from-index-html"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="replace-from-index-html"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="replace-from-index-html"
NEXT_PUBLIC_FIREBASE_APP_ID="replace-from-index-html"
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID="replace-from-index-html"
```
Verify: `cat .env | grep DATABASE_URL` returns the connection string line; `cat .env.local | grep NEXT_PUBLIC_FIREBASE` returns 6 lines.

#### Task 1.3 — Configure Tailwind design tokens
Edit `src/app/globals.css` — replace the Tailwind directives block with design-system variables mirroring `style.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --color-primary: #8E44AD;
    --color-accent: #F1C40F;
    --color-bg: #FFFFFF;
    --color-surface: #F7F3FB;
    --color-border: #D8C4E8;
    --color-text: #2A2A2A;
    --color-text-muted: #6B6B6B;
    --radius: 20px;
    --radius-sm: 8px;
  }
  .dark {
    --color-bg: #1A0B2E;
    --color-surface: #2A1B3E;
    --color-border: #6B4FA1;
    --color-text: #F8F5FF;
    --color-primary: #B37FE0;
  }
  body {
    background-color: var(--color-bg);
    color: var(--color-text);
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    transition: background-color 0.2s, color 0.2s;
  }
}
@layer components {
  .btn {
    @apply inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none;
  }
  .btn-primary { @apply bg-[#8E44AD] text-white; }
  .btn-accent { @apply bg-[#F1C40F] text-black; }
  .btn-ghost { @apply bg-transparent border border-current text-current; }
  .card {
    @apply rounded-[var(--radius)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 transition-all duration-200;
  }
}
```

Verify: `npm run build` passes without CSS errors (run once Phase 2 pages exist; for now just confirm the file parses — skip if build fails due to missing pages, revisit in Task 4.1).

Commit: `git commit -m "feat: add dependencies, prisma init, tailwind design tokens"`.

---

### Phase 2 — Database schema (Prisma + PostgreSQL)

#### Task 2.1 — Write Prisma schema
Overwrite `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  image         String?
  emailVerified Boolean   @default(false)
  provider        String    @default("email") // email | google
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  orders        Order[]
}

model Product {
  id          String   @id @default(cuid())
  name        String
  nameAr      String?
  price       Int
  ageBracket  String
  category    String
  stock       String   @default("In Stock")
  images      Json
  description String
  descriptionAr String?
  details     String?
  isSpecial   Boolean  @default(false)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  orderItems  OrderItem[]
}

model Order {
  id        String   @id @default(cuid())
  userId    String?
  user      User?    @relation(fields: [userId], references: [id])
  total     Int
  status    String   @default("pending") // pending | paid | delivered
  createdAt DateTime @default(now())
  items     OrderItem[]
}

model OrderItem {
  id        String @id @default(cuid())
  orderId   String
  order     Order  @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productId String
  product   Product @relation(fields: [productId], references: [id])
  quantity  Int
  price     Int // snapshot price at purchase
}
```

Apply to database:
```bash
npx prisma db push
```
Expected output: `✔ Your database is now in sync with your schema.` (or lists created tables).

Generate client:
```bash
npx prisma generate
```
Expected output: `✔ Generated Prisma Client ... to ./node_modules/@prisma/client in ...ms`.

Verify client imports: `node -e "const { PrismaClient } = require('./node_modules/@prisma/client'); console.log(new PrismaClient().constructor.name)"` → prints `PrismaClient`.

Commit: `git commit -m "feat: prisma schema with User/Product/Order/OrderItem, db push + generate"`.

---

### Phase 3 — Seed database from products.json

#### Task 3.1 — Copy products.json into the Next.js project
```bash
cp D:/0x\ Vaults/products.json prisma/products.json
```
Verify: `head -c 200 prisma/products.json` starts with `{` and contains `"store"`.

#### Task 3.2 — Write seed script
Create `prisma/seed.ts`:

```ts
import { PrismaClient } from '@prisma/client'
import productsData from './products.json'

const prisma = new PrismaClient()

async function main() {
  const store = productsData.store

  // Seed products from products.json
  for (const p of productsData.products) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        name: p.name,
        nameAr: p.nameAr ?? null,
        price: p.price,
        ageBracket: p.ageBracket,
        category: p.category,
        stock: p.stock,
        images: p.images,
        description: p.description,
        descriptionAr: p.descriptionAr ?? null,
        details: p.details ?? null,
        isSpecial: store.specialOffers?.includes(p.id) ?? false,
      },
    })
  }

  const count = await prisma.product.count()
  console.log(`Seeded ${count} products.`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
```

Add to `package.json` scripts:
```json
"prisma": { "seed": "tsx prisma/seed.ts" }
```
(Install `tsx` if not present: `npm install -D tsx`.)

Run seed:
```bash
npx tsx prisma/seed.ts
```
Expected output: `Seeded 21 products.`

Verify count via Prisma:
```bash
npx tsx -e "import {PrismaClient} from '@prisma/client';const p=new PrismaClient();p.product.count().then(c=>console.log('products:',c)).finally(()=>p.\$disconnect())"
```
Expected: `products: 21`.

Commit: `git commit -m "feat: seed products from products.json into postgres via prisma"`.

---

### Phase 4 — Firebase auth

#### Task 4.1 — Firebase client config
Create `src/lib/firebase.ts`:

```ts
import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)
export const auth = getAuth(app)
export default app
```

#### Task 4.2 — Auth helpers (sign in / sign up / sign out / profile)
Create `src/lib/auth.ts`:

```ts
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  User,
} from 'firebase/auth'
import { auth } from './firebase'

const provider = new GoogleAuthProvider()

export async function signInWithGoogle() {
  return signInWithPopup(auth, provider)
}

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password)
}

export async function signUpWithEmail(email: string, password: string) {
  return createUserWithEmailAndPassword(auth, email, password)
}

export async function logout() {
  return signOut(auth)
}

export function currentUser(): User | null {
  return auth.currentUser
}

export function onAuthStateChanged(cb: (user: User | null) => void) {
  return auth.onAuthStateChanged(cb)
}
```

Verify: `npx tsc --noEmit` passes (no type errors in `src/lib/*`).

Commit: `git commit -m "feat: firebase client config and auth helpers"`.

---

### Phase 5 — UI: copy + make responsive

#### Task 5.1 — Shared UI primitives
Create `src/components/ui/button.tsx`:

```tsx
import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        accent: 'bg-accent text-accent-foreground hover:bg-accent/90',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 px-8',
        full: 'w-full',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
)

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  )
})

Button.displayName = 'Button'
```

Create `src/lib/utils.ts`:

```ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

Install `class-variance-authority` and `@radix-ui/react-slot`:
```bash
npm install class-variance-authority @radix-ui/react-slot
```

Verify: `npx tsc --noEmit` passes.

Commit: `git commit -m "feat: shared ui primitives (button, cn utils)"`.

#### Task 5.2 — Responsive header + mobile menu
Create `src/components/Header.tsx` (replaces the static `<header>`; uses lucide-react icons: `Menu`, `Search`, `ShoppingCart`, `Moon`, `Sun`, `Mail`, `LogIn`, `User`):

```tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Menu, Search, ShoppingCart, Moon, Sun, Mail, LogIn, User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/catalog', label: 'Catalog' },
  { href: '/about', label: 'About Us' },
  { href: '/watchlist', label: 'Watchlist' },
  { href: '/delivery', label: 'Delivery Info' },
]

export function Header({ user }: { user: { name?: string | null; email?: string | null } | null }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [dark, setDark] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/80 backdrop-blur">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl font-bold text-[var(--color-primary)] tracking-tighter">E</span>
              <span className="font-heading text-xl font-bold">lona's Toys</span>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="hover:text-[var(--color-primary)] transition-colors">
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setDark((d) => !d)} aria-label="Toggle theme">
              {dark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </Button>
            <Link href="https://wa.me/96178702712" target="_blank" rel="noopener noreferrer" className="hidden sm:flex items-center gap-2 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-primary)]">
              <Mail className="w-3 h-3" /> WhatsApp
            </Link>
            <Button variant="ghost" size="sm" aria-label="Sign in">
              {user ? <User className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open menu">
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        <div className="md:hidden" className={cn('transition-all absolute top-full left-0 right-0 border-t border-[var(--color-border)] bg-[var(--color-surface)]', menuOpen ? 'block' : 'hidden')}>
          <div className="px-4 py-4 space-y-3">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="block px-4 py-2 rounded-lg hover:bg-accent/50 transition-colors" onClick={() => setMenuOpen(false)}>
                {n.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-[var(--color-border)] flex gap-2">
              <Button variant="ghost" onClick={() => setDark((d) => !d)} className="flex-1">
                {dark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </Button>
              <Button variant="ghost" onClick={() => setMenuOpen(false)} className="flex-1">
                {user ? <User className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
```

Verify: create a smoke page `src/app/_smoke/page.tsx` rendering `<Header user={null} />`, run `npm run dev`, open `http://localhost:3000/_smoke` — expect header renders without crash and mobile toggle button present. Delete the smoke page after.

Commit: `git commit -m "feat: responsive header with lucide icons and mobile menu"`.

#### Task 5.3 — Homepage (copy hero, offers, categories, socials, feedbacks, location)
Create `src/app/page.tsx` (server component) porting `index.html` sections into responsive Tailwind grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`), using lucide icons instead of `assets/icons/*.png`. Keep `data-i18n` keys where sensible for the future EN/AR toggle.

Key responsive details:
- Hero: `flex-col lg:flex-row`, logo + tagline + CTAs stack on mobile.
- Special offers / categories: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6`.
- Feedback cards: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6`.

Include `<FirebaseAuthProvider>`-style client wrapper for auth state (see Task 5.5). Keep `apps script` Firebase initialization out of page; use `src/lib/firebase` in client components only.

Verify: `npm run dev`, visit `http://localhost:3000` — expect hero, offers grid, categories grid, feedbacks, location sections; resize browser / toggle device toolbar — columns collapse to 1 on mobile without horizontal scroll.

Commit: `git commit -m "feat: responsive homepage ported from index.html"`.

#### Task 5.4 — Catalog page (search + filters + product grid, responsive)
Create `src/app/catalog/page.tsx` porting `catalog.html`:
- Search input + Age/Category/Price filter toggles (accordion on mobile, open sections on desktop).
- Product grid `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6`.
- Each card: image (from `product.images[0]` or `assets/placeholder-bear-card.png` fallback in `public/assets/`), name, price, age badge, category, stock, "Add to WhatsApp" button.
- Fetch products from `GET /api/products` (created in Phase 6) — use `fetch` in a client component or server component `fetch` directly.

Verify: `npm run dev`, visit `http://localhost:3000/catalog` — expect 21 product cards; filters render; mobile view stacks filters vertically.

Commit: `git commit -m "feat: responsive catalog page with filters and product grid"`.

#### Task 5.5 — Product detail page
Create `src/app/product/[id]/page.tsx` porting `product-detail.html`:
- Fetch single product via `GET /api/products/[id]`.
- Image gallery (first image + thumbnails), name EN/AR, price, age, category, stock, description, "Add to WhatsApp" button with `wa.me/96178702712` pre-filled message.
- Responsive: single column on mobile, image-left / info-right on ≥ lg.

Verify: `http://localhost:3000/product/p001` renders Teddy Bear Plush details; invalid id returns 404 page.

Commit: `git commit -m "feat: product detail page with responsive layout"`.

#### Task 5.6 — About, Delivery, Watchlist pages
Create `src/app/about/page.tsx`, `src/app/delivery/page.tsx`, `src/app/watchlist/page.tsx` porting the respective static pages (responsive containers, WhatsApp CTA, watchlist empty state). Watchlist is client-side only (no DB model yet) — empty state + "Browse Catalog" CTA.

Verify each route loads at `/about`, `/delivery`, `/watchlist` without errors.

Commit: `git commit -m "feat: about, delivery, watchlist pages"`.

#### Task 5.7 — Auth modal (Firebase email/password + Google)
Create `src/components/AuthModal.tsx` porting `index.html` auth modal:
- Tabs: Sign in / Create account.
- Google button (lucide `Mail`-styled or real Google SVG kept in `public/assets/icons/google.png` as fallback).
- Email/password fields, "Sign In", "Create account" buttons wired to `src/lib/auth.ts`.
- "Sign in / Join" header button opens it; signed-in state shows user avatar/name + Sign out.

Verify: `npx tsc --noEmit` passes; manually open modal, confirm no crash on button clicks (Firebase not configured yet — expected: config error only when actually submitting, which is fine for this task).

Commit: `git commit -m "feat: firebase auth modal (google + email/password)"`.

---

### Phase 6 — Product CRUD API routes

#### Task 6.1 — GET /api/products (list)
Create `src/app/api/products/route.ts`:

```ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const products = await prisma.product.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json(products)
}
```

Create `src/lib/prisma.ts` (singleton client for dev hot-reload safety):

```ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : [],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

Verify:
```bash
curl -s http://localhost:3000/api/products | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{const j=JSON.parse(d);console.log('count:',j.length,'first id:',j[0]?.id)})"
```
Expected: `count: 21 first id: p001` (dev server must be running).

#### Task 6.2 — GET /api/products/[id]
Create `src/app/api/products/[id]/route.ts`:

```ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({ where: { id: params.id } })
  if (!product) return NextResponse.json({ error: 'not found' }, { status: 404 })
  return NextResponse.json(product)
}
```

Verify:
```bash
curl -s http://localhost:3000/api/products/p001 | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log(JSON.parse(d).name))"
```
Expected: `Teddy Bear Plush`.

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/products/nope
```
Expected: `404`.

#### Task 6.3 — POST /api/products (create, admin-only stub)
Create `src/app/api/products/route.ts` POST handler (extend Task 6.1 file):

```ts
export async function POST(req: Request) {
  // TODO: gate with Firebase ID token verification in a later task
  const body = await req.json()
  const product = await prisma.product.create({ data: body })
  return NextResponse.json(product, { status: 201 })
}
```

Verify:
```bash
curl -s -X POST http://localhost:3000/api/products -H 'Content-Type: application/json' -d '{"id":"p100","name":"Test Toy","price":10,"ageBracket":"3-5 Years","category":"Educational & STEM","images":["/assets/placeholder-bear-card.png"],"description":"test"}' | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{const j=JSON.parse(d);console.log('created:',j.id,j.name)})"
```
Expected: `created: p100 Test Toy`.

#### Task 6.4 — PUT /api/products/[id] (update)
Extend `src/app/api/products/[id]/route.ts`:

```ts
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json()
  const product = await prisma.product.update({ where: { id: params.id }, data: body })
  return NextResponse.json(product)
}
```

Verify:
```bash
curl -s -X PUT http://localhost:3000/api/products/p100 -H 'Content-Type: application/json' -d '{"price":12}' | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log('price:',JSON.parse(d).price))"
```
Expected: `price: 12`.

#### Task 6.5 — DELETE /api/products/[id] (delete)
Extend `src/app/api/products/[id]/route.ts`:

```ts
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  await prisma.product.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
```

Verify:
```bash
curl -s -X DELETE http://localhost:3000/api/products/p100 | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log('deleted:',JSON.parse(d).ok))"
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/products/p100
```
Expected: `deleted: true` then `404`.

Commit each CRUD task separately or grouped: `git commit -m "feat: product CRUD api routes (get/post/put/delete)"`.

---

### Phase 7 — Tests / validation (TDD cycle per code task)

Testing stack: `vitest` + `@testing-library/react` + `prisma` (test database). Install once:
```bash
npm install -D vitest @testing-library/react @testing-library/user-event jsdom happy-dom
```
Add `test` script to `package.json`: `"test": "vitest run"`.

For each code task above, follow TDD:
1. Write a failing test (exact file, exact assertion).
2. Run `npx vitest run <file>` → observe failure.
3. Implement minimally (the task code).
4. Run again → observe pass.
5. Commit.

**Task 7.1 — Prisma client unit test**
File `src/lib/prisma.test.ts`:
```ts
import { prisma } from './prisma'
it('exports a prisma client', () => { expect(prisma).toBeDefined() })
```
Expected pass: `Test Files 1 passed | Tests 1 passed`.

**Task 7.2 — Product count test (DB)**
File `src/lib/productCount.test.ts`:
```ts
import { prisma } from './prisma'
it('has 21 seeded products', async () => {
  const c = await prisma.product.count()
  expect(c).toBe(21)
})
```
Requires seeded DB (Phase 3). Expected pass: count 21.

**Task 7.3 — Catalog page renders products**
File `src/app/catalog/page.test.tsx` (using @testing-library/react + mock fetch):
Mock `fetch` to return 3 products, assert 3 cards render. Expected pass: 3 product cards in document.

**Task 7.4 — Auth helpers (mock firebase)**
File `src/lib/auth.test.ts` — mock `firebase/auth`, assert `signInWithEmail` calls firebase with correct args. Expected pass.

**Task 7.5 — E2E-ish CRUD via curl** (already in Phase 6 verify steps) — these double as validation; expected outputs documented above.

Validation summary command:
```bash
npm run build && npx vitest run
```
Expected: build succeeds, all test files pass.

Commit: `git commit -m "test: add unit tests for prisma, catalog page, auth helpers"`.

---

## Risks, tradeoffs, and open questions

| Risk | Mitigation |
|------|------------|
| Firebase apiKey in `index.html` is a placeholder (`«reda…»`). Real Firebase project credentials are required for auth to actually work. | User must supply real Firebase config values; plan leaves `NEXT_PUBLIC_*` placeholders to fill from Firebase Console. |
| PostgreSQL database not yet provisioned. `DATABASE_URL` is a localhost placeholder. | User must provide a PostgreSQL instance (local Docker, Neon, Supabase, etc.) and update `.env` before `prisma db push` / seed. |
| Next.js App Router + Firebase client SDK: auth state doesn't survive SSR by default. | Keep auth in client components (`'use client'`) only; server API routes verify the ID token from the `Authorization` header (to be added in a follow-up task). |
| Existing `style.css` design tokens are hand-rolled; Tailwind config doesn't reference them yet. | `globals.css` maps CSS variables to Tailwind classes (`--color-primary` etc.) so the visual design carries over without duplicating values. |
| `products.json` images all point to `assets/placeholder-bear-card.png`. | Seed keeps image paths as-is; plan notes real product photos must be swapped in later (matches existing `project.md` remaining action). |
| EN/AR bilingual + RTL exists in static site but isn't implemented in this plan. | `data-i18n` keys preserved on elements; full i18n/RTL deferred to a follow-up task (YAGNI for this migration). |

**Open questions to confirm with the user before executing:**
1. Where is the PostgreSQL database hosted (local Docker, managed service), and what are its credentials?
2. What are the real Firebase project config values (replace the placeholders)?
3. Should the new Next.js project live at `D:/0x Vaults/elonas-toys-web/`, or inside the existing repo under `02_PROJECTS/elonas-toys-website/`?

---

**Deliverable:** This plan file at `D:/0x Vaults/.hermes/plans/2026-11-28_220530-migrate-to-nextjs-responsive-postgres-prisma-firebase.md`.

I have **not** executed any of the above (plan mode). Ready to execute — I can run it directly or delegate to a subagent. Let me know when to start, and confirm the open questions above (database location, Firebase credentials, project path).