# my-site — Loyiha Review hisoboti

**Sana:** 2026-11-26
**Loyiha:** `/home/alisher/projects/my-site`
**Tekshiruv turi:** to'liq kod va arxitektura tahlili (read-only, kod o'zgartirilmagan)

---

## 1. Umumiy tavsif

Loyiha — pnpm workspaces asosidagi monorepo. Uchta mustaqil Next.js ilovasi va ikkita umumiy paketdan iborat:

```
my-site/
├── apps/
│   ├── web/      # Ommaviy portfolio sayti (Next.js, port 3000)
│   ├── admin/    # Admin panel (Next.js, port 3001)
│   └── api/      # Backend API (Next.js route handlers, port 3002, basePath /api/v1)
├── packages/
│   ├── shared/   # Umumiy tiplar va sxemalar
│   └── database/ # Supabase client va DB tiplari
├── supabase/     # Migratsiyalar (SQL)
├── docs/
└── .github/workflows/
```

**Texnologiyalar:** Next.js 15.5.22, React 18, TypeScript, pnpm 10.33.0, Supabase (Postgres + Storage + RLS), Zod, Tailwind CSS.

---

## 2. Ma'lumot oqimi

```
Supabase (Postgres + Storage)
        │
        ▼
apps/api  (/api/v1)  ──►  apps/web   (PortfolioDataProvider orqali)
        │            ──►  apps/admin (JWT + requireAdmin)
        ▼
packages/database (Supabase client, tiplar)
packages/shared   (umumiy tiplar/sxemalar)
```

- **web** ma'lumotlarni `PortfolioDataProvider` konteksti orqali oladi, API'ga `portfolio-api.ts` bilan murojaat qiladi.
- **admin** barcha so'rovlarda JWT yuboradi; API tomonda `requireAdmin` middleware tekshiradi.
- **api** Supabase'ga `packages/database` orqali ulanadi.

---

## 3. Tekshiruv natijalari

### 3.1 `pnpm type-check`

```
web      ✅ o'tdi
api      ✅ o'tdi
shared   ✅ o'tdi
database ✅ o'tdi
admin    ❌ yiqildi
```

Xato:

```
apps/admin/src/app/layout.tsx(1,31): error TS2307: Cannot find module 'next'
  or its corresponding type declarations.
```

Shuningdek `.next/types/*` va `src/app/robots.ts` ham shu sababdan yiqiladi. Chiqish kodi: `2`.

**Sabab:** `apps/admin/node_modules/next` symlink buzilgan — u `.pnpm/next@15.5.22_..._react-dom@...` manziliga ishora qiladi, lekin diskda real papka `_@types+node@20.19.40_` suffiksi bilan mavjud. Ya'ni `node_modules` holati `pnpm-lock.yaml` bilan mos emas.

**Davosi:** `pnpm install` (lock fayl o'zgarmaydi, faqat symlink'lar tiklanadi).

> `pnpm install` va `build` ataylab ishga tushirilmadi — foydalanuvchi ruxsatini kutish uchun.

### 3.2 Git holati

`git status --short` — bo'sh. Ishchi daraxt toza, hech qanday o'zgarish yo'q.

Oxirgi commitlar: `d98b028 chore(web): update project files`, undan oldin `fix(resume)`, `feat(resume)` va h.k.

---

## 4. Muammolar (muhimlik bo'yicha)

### P1 — Jiddiy / funksiyaga bevosita ta'sir qiladi

#### 4.1. `env.ts` vergulli CORS ro'yxatini rad etadi

`apps/api/src/env.ts` da:

```ts
CLIENT_ORIGIN: z.string().url(),
ADMIN_ORIGIN: z.string().url(),
```

`z.string().url()` bitta URL'ni talab qiladi, vergul bilan ajratilgan ro'yxatni emas. Ammo `apps/api/src/app.ts` bu qiymatni `split(',')` qilib ishlatadi. Natijada bir nechta origin berilsa (masalan localhost + production) API ishga tushmaydi yoki validatsiya yiqiladi.

**Tavsiya:** `z.string().transform(v => v.split(',').map(s => s.trim()).filter(Boolean))` yoki `z.string().refine(...)` bilan har bir elementni `url()` orqali tekshirish.

#### 4.2. CORS ruxsatsiz originga noto'g'ri javob qaytaradi

`app.ts` da ruxsat etilmagan origin uchun `clientOrigins[0]` qaytariladi — bu noto'g'ri xatti-harakat. Ruxsat etilmagan origin'da `Access-Control-Allow-Origin` umuman qo'yilmasligi kerak (yoki aniq rad javobi).

#### 4.3. Bosh sahifa API o'chsa bo'sh qoladi

`apps/web/src/features/portfolio/PortfolioDataProvider.tsx` da `initialData` bo'sh:

```ts
{ projects: [], skills: {} }
```

API ishlamasa yoki sekin javob bersa, bosh sahifadagi loyihalar va ko'nikmalar bo'limlari butunlay bo'sh ko'rinadi. `docs/` dagi statik ma'lumotlar (`apps/web/src/data/projects.ts`, `skills.ts`, `home.ts`) faqat `/projects/[slug]` va sitemap'da ishlatiladi — fallback sifatida ulanmagan.

**Tavsiya:** `initialData` ga statik ma'lumotlarni berish yoki fetch xato bo'lganda statik fallback'ga o'tish.

#### 4.4. `generateStaticParams` faqat statik ro'yxatdan foydalanadi

`apps/web/src/app/projects/[slug]/page.tsx` da `generateStaticParams` faqat `src/data/projects.ts` dagi qattiq yozilgan ro'yxatni oladi. Admin panelda yangi loyiha qo'shilsa, u build vaqtida statik generatsiya qilinmaydi — faqat runtime'da topiladi (yoki umuman topilmaydi, agar `dynamicParams = false` bo'lsa).

### P2 — O'rtacha / texnik qarz

#### 4.5. `packages/shared` va `packages/database` ishlatilmayapti

`packages/shared/src/portfolio.ts` va `packages/database/src/index.ts` hech qayerda import qilinmagan. Natijada:

- `apps/web/src/features/portfolio/portfolio-api.ts` va `apps/admin/src/lib/api.ts` da tiplar **takrorlangan**;
- bitta o'zgarish 2–3 joyda qo'lda yangilanishi kerak;
- monorepo'ning asosiy afzalligi (umumiy tiplar) yo'qolgan.

**Tavsiya:** tiplarni `packages/shared` ga ko'chirish va ikkala ilovada import qilish.

#### 4.6. CI Node 18 da ishlaydi, root esa >=20 talab qiladi

`.github/workflows/ci.yml` da Node 18, `package.json` da `engines.node: ">=20"`. CI muvaffaqiyatli o'tsa ham, bu kelajakda muammo beradi (yoki aksincha — CI noto'g'ri muhitda yashil ko'rsatadi).

**Tavsiya:** CI'ni Node 20 ga ko'tarish.

#### 4.7. CSP `'unsafe-inline'`

`apps/web/next.config.js` da CSP `script-src` da `'unsafe-inline'` bor. Bu XSS himoyasini sezilarli darajada zaiflashtiradi.

**Tavsiya:** Next.js `nonce` mexanizmidan foydalanish yoki hech bo'lmaganda `'strict-dynamic'` bilan birgalikda qo'llash.

#### 4.8. Supabase ref ikki joyda hardcoded

`kxwuqulepsuwnlvygfij` qiymati `next.config.js` ichida ikki marta qattiq yozilgan (`img-src` va `connect-src` uchun). Env o'zgarsa, CSP yangilanmay qoladi.

**Tavsiya:** env o'zgaruvchisidan olish.

#### 4.9. Brauzer komponentida `next: { revalidate }`

Client komponentda `fetch(..., { next: { revalidate } })` ishlatilgan joy bor — bu server-only opsiya, brauzerda hech qanday ta'sir qilmaydi (shunchaki e'tiborsiz qoldiriladi). Chalkashlik tug'diradi.

**Tavsiya:** olib tashlash yoki izoh bilan tushuntirish.

#### 4.10. Resume rate-limit jadvali tozalanmaydi

Bulutli rezyume uchun rate-limit yozuvlari jadvalda to'planib boradi, tozalash (cleanup) mexanizmi yo'q. Uzoq muddatda jadval o'sib ketadi.

**Tavsiya:** cron/pg_cron yoki davriy tozalash.

#### 4.11. `contact_messages` uchun pagination yo'q

Admin panelda xabarlar ro'yxati to'liq yuklanadi. Xabarlar ko'paygan sari sekinlashadi.

**Tavsiya:** cursor yoki offset-based pagination.

#### 4.12. Admin'da drag & drop tartiblash yo'q

Loyiha/ko'nikma tartibini o'zgartirish uchun qo'lda `sort_order` kiritish kerak. UX nuqtai nazaridan noqulay.

### P3 — Kichik / kosmetik

#### 4.13. README eskirgan

`README.md` da Next 14.2, `html2canvas`/`jsPDF` va `src/` tuzilmasi tilga olinadi — hozirgi holatga mos emas (Next 15.5.22, boshqa struktura).

#### 4.14. Testlar deyarli yo'q

Butun loyihada bitta test bor: `apps/api/src/schemas.test.ts` (35 qator). API endpointlari, auth logikasi va resume HMAC tekshiruvi testlanmagan.

#### 4.15. Resume HMAC va rate-limit logikasi bir faylda

`apps/api/src/app.ts` ichida `requireAdmin`, resume HMAC tekshiruvi va rate-limit logikasi aralashgan — fayl o'sib bormoqda, ajratish tavsiya etiladi.

---

## 5. Funksional bo'shliqlar (feature gaps)

| Soha | Holat |
|------|-------|
| Admin'da tartiblash (drag & drop) | yo'q, faqat qo'lda `sort_order` |
| Xabarlar (contact) pagination | yo'q |
| Statik fallback (web) | faqat project-details va sitemap'da |
| Umumiy tiplar | mavjud, lekin ishlatilmaydi |
| Test qamrovi | ~1 test |
| Rate-limit tozalash | yo'q |
| Dinamik loyiha sahifalari | build vaqtida statik ro'yxatga bog'langan |

---

## 6. Nima yaxshi qilingan

- **Monorepo tuzilmasi** mantiqiy va toza: web / admin / api ajratilgan, umumiy paketlar uchun joy bor.
- **Supabase RLS** migratsiyalarda to'g'ri sozlangan (`20260730010000_portfolio_cms.sql`), `portfolio` bucket public qilib belgilangan.
- **Zod sxemalari** API'da kiritilgan ma'lumotlarni tekshirish uchun ishlatilgan.
- **Auth ajratilgan**: admin JWT, API tomonda `requireAdmin` — himoya qatlami mavjud.
- **Resume uchun HMAC + rate-limit** — ongli ravishda xavfsizlik o'ylangan.
- **Env fayllar** to'g'ri gitignore qilingan; `git ls-files` faqat `.env.example` larni ko'rsatadi.
- **Prettier / ESLint / Husky / lint-staged / commitlint** — sifat nazorati zanjiri to'liq.

---

## 7. Tavsiya etilgan bajarish tartibi

1. **`pnpm install`** — admin `node_modules` symlink'larini tiklash.
2. **Admin type-check + build** — `pnpm --filter @alisherdev/admin type-check` va `build` bilan tasdiqlash.
3. **`apps/api/src/env.ts`** — CORS origin ro'yxatini to'g'ri validatsiya qilish (P1).
4. **`app.ts`** — ruxsatsiz origin uchun header qo'ymaslik (P1).
5. **Bosh sahifa statik fallback** — `PortfolioDataProvider` `initialData` (P1).
6. **`generateStaticParams`** — dinamik loyihalarni qamrab olish (P1).
7. **`packages/shared` tiplarni ulash** — takrorlanishni yo'qotish (P2).
8. **CI Node 20** (P2).
9. **Xabarlar pagination + rate-limit cleanup** (P2).
10. **README yangilash, testlar qo'shish** (P3).

---

## 8. Eslatma

Bu hisobot faqat tahlil natijasi. Hozircha loyiha kodiga **hech qanday o'zgarish kiritilmagan**. Bajarilishi kerak bo'lgan ishlar foydalanuvchi tomonidan alohida topshiriladi.

Tekshirilgan buyruq: `cd /home/alisher/projects/my-site && pnpm type-check` (chiqish kodi 2 — faqat admin tufayli).
