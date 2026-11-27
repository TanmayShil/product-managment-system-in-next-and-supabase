# Product Management System

A role-based product and category management app built with **Next.js (App Router)**, **Supabase** (Auth + Postgres + Storage + Row Level Security) and **Zustand** for state management.

There are three roles:

| Role | What they can do |
|---|---|
| **user** | Browse published products, search / filter / sort them. Cannot enter `/admin`. |
| **vendor** | Everything a user can, plus `/admin/dashboard` and `/admin/products`. Creates products (saved as *unpublished*) and sees **only their own** products. |
| **admin** | Full panel: categories, all products (publish / unpublish), users (change role between user and vendor). |

> **How to read this document.** Sections 1–7 describe what is in the code. Section 8 onward (SQL, RLS, storage) is the *database side*: your zip contains no `.sql` file, so the schema and policies there are **reconstructed from how the code queries the database, plus the policy fragments left in code comments**. Run them in a test project first and compare with what you already have in the Supabase dashboard.

---

## Table of Contents

1. [Tech stack](#1-tech-stack)
2. [Project structure](#2-project-structure)
3. [Getting started](#3-getting-started)
4. [Architecture overview](#4-architecture-overview)
5. [State management with Zustand](#5-state-management-with-zustand)
6. [Authentication – how it works end to end](#6-authentication--how-it-works-end-to-end)
7. [Route protection and role-based UI](#7-route-protection-and-role-based-ui)
8. [Supabase in depth](#8-supabase-in-depth)
9. [Database schema (SQL)](#9-database-schema-sql)
10. [Row Level Security policies (SQL)](#10-row-level-security-policies-sql)
11. [Storage buckets and policies](#11-storage-buckets-and-policies)
12. [Every query the app runs](#12-every-query-the-app-runs)
13. [Feature walkthroughs](#13-feature-walkthroughs)
14. [Security review – read this before going live](#14-security-review--read-this-before-going-live)
15. [Known bugs and unfinished parts](#15-known-bugs-and-unfinished-parts)
16. [Roadmap and troubleshooting](#16-roadmap-and-troubleshooting)

---

## 1. Tech stack

| Area | Library | Notes |
|---|---|---|
| Framework | `next` 16.4.3, `react` 19.3 | App Router, React Compiler, `cacheComponents`, `partialPrefetching` enabled in `next.config.ts` |
| Backend | `@supabase/supabase-js` | Auth, Postgres (PostgREST), Storage. `@supabase/ssr` is installed but **not used yet** |
| State | `zustand` 5 | One store per domain (auth, category, product, users) |
| Forms | `react-hook-form` + `yup` + `@hookform/resolvers` | Validation schemas live in `src/service/validation` |
| UI | Tailwind CSS 4, shadcn/ui (`base-nova` style), `@base-ui/react`, `lucide-react` | Components in `src/components/ui` |
| Feedback | `sonner` | Toasts, mounted in `src/app/provider.tsx` |
| Theme | `next-themes` | Light / dark / system |
| Cookies | `cookies-next` | Stores `token`, `role`, `user` on the client |

**Leftover dependencies** (not used by the code, safe to remove): `appwrite`, `@appwrite.io/react`, `@reduxjs/toolkit`, `react-redux`, `axios`, `cn` (you import `cn` from it in `lib/utils.ts`; the usual shadcn setup uses `clsx` + `tailwind-merge`). The `package.json` name is still `nextjs-with-appwrite-redux-toolkit`.

---

## 2. Project structure

```
nextjs-with-supabase-zustand/
├── .env.local                     # Supabase URL + publishable key (do not commit)
├── next.config.ts                 # remote image host, React Compiler, Turbopack CSS rule
├── components.json                # shadcn/ui config
└── src/
    ├── middleware.ts              # guards /admin/* using cookies
    ├── lib/
    │   ├── supbaseClient.ts       # the single Supabase browser client
    │   └── utils.ts               # cn() helper
    ├── app/
    │   ├── layout.tsx             # root layout + <Providers>
    │   ├── provider.tsx           # ThemeProvider + Toaster
    │   ├── (user-pannel)/         # PUBLIC site (route group, no URL segment)
    │   │   ├── layout.tsx         # Header + Footer
    │   │   ├── page.tsx           # Home (stub)
    │   │   ├── products/page.tsx  # product listing with search/filter/sort
    │   │   ├── products/[id]/     # product detail (stub)
    │   │   ├── about-us/, contact/  (stubs)
    │   └── admin/                 # PROTECTED panel
    │       ├── layout.tsx         # Navbar + Sidebar
    │       ├── dashboard/         (stub)
    │       ├── category/          # category list, publish toggle, add
    │       ├── products/          # product list, publish toggle, add
    │       ├── users/             # user list, role change
    │       └── settings/          (stub)
    ├── components/
    │   ├── AuthDialog / LoginForm / RegisterForm
    │   ├── ProductDialog / CategoryDialog
    │   └── ui/                    # shadcn primitives
    ├── layouts/
    │   ├── user-pannel/           # Header, Footer
    │   └── admin-pannel/          # Navbar, Sidebar (role-filtered menu)
    ├── store/                     # Zustand stores
    ├── service/
    │   ├── helper/                # *.function.ts = all Supabase calls
    │   └── validation/            # yup schemas
    └── types/interface/           # TypeScript interfaces
```

The code follows a clean 3-layer pattern, which is the key to understanding it:

```
Component  ──calls──▶  Zustand store action  ──calls──▶  service/helper/*.function.ts  ──▶  Supabase
 (UI only)            (state + toasts)                   (pure data access, returns          (Auth / DB /
                                                          {success, message, data})           Storage)
```

Every service function returns the same envelope (`ApiResponse<T>` in `types/interface/global.interface.ts`):

```ts
{ success: boolean; message: string; data?: T | null }
```

Errors are normalised by `getErrorMessage()` so the UI never has to inspect raw Supabase errors.

---

## 3. Getting started

### Prerequisites
- Node.js 20+ and npm
- A Supabase project (free tier is fine)

### Steps

```bash
# 1. install
npm install

# 2. create .env.local in the project root
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your publishable / anon key>

# 3. in Supabase → SQL Editor run, in order:
#    section 9 (schema), section 10 (RLS), section 11 (storage)

# 4. update next.config.ts → images.remotePatterns[0].hostname
#    to YOUR project host (<your-project-ref>.supabase.co)

# 5. run
npm run dev          # http://localhost:3000
```

### Create the first admin
Registration always creates role `user` (see `registerUserFns`). Promote your first account manually in the SQL Editor:

```sql
update public.users set role = 'admin' where email = 'you@example.com';
```

Log out and back in so the `role` cookie refreshes.

### Scripts
| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint |

---

## 4. Architecture overview

```mermaid
flowchart LR
  B[Browser] -->|request /admin/*| M[middleware.ts<br/>checks cookies]
  M -->|allowed| P[Next.js page<br/>client component]
  P --> S[Zustand store]
  S --> F[service/helper function]
  F -->|supabase-js<br/>anon key + user JWT| SB[(Supabase)]
  SB --> A[Auth - GoTrue]
  SB --> D[(Postgres + RLS)]
  SB --> ST[Storage buckets]
```

Important consequence: **all data access happens in the browser** with the public key. There is no server-side API layer. That means **Postgres RLS is the only real security boundary** — the middleware and the hidden buttons in the UI are convenience, not protection. Sections 10 and 14 explain why.

---

## 5. State management with Zustand

| Store | Holds | Main actions |
|---|---|---|
| `useAuthStore` | `user`, `role`, `token`, dialog open/mode, password-visibility flags, loading/error | `userRegister`, `userLogin`, `userLogout`, `openAuthDialog`, `changeAuthMode` |
| `useCategoryStore` | `adminCategories` (all), `categories` (published), dialog state, upload preview | `fetchListAdminCategories`, `fetchListCategories`, `addCategory`, `statusUpdate` |
| `useProductStore` | `adminProducts`, `products`, filters (`searchTerm`, `selectedCategory`, `sortOrder`), dialog state | `fetchListAdminProducts`, `fetchListProducts`, `addProduct`, `statusUpdate` |
| `useUsersStore` | `users` | `fetchUserList`, `roleUpdate` |

Patterns worth knowing:

- **Two lists per entity.** `adminCategories` / `adminProducts` are what the panel sees (including unpublished). `categories` / `products` are the public, published-only lists. They are separate so that filtering on the public page never disturbs the admin table.
- **Optimistic-ish updates.** After a publish toggle succeeds, the store patches the single row in memory instead of refetching.
- **Auth store hydration.** `role`, `token`, `user` are initialised from cookies at store creation (`getCookie`). This runs when the module is first loaded; see [bug #7](#15-known-bugs-and-unfinished-parts) about SSR.
- **Debounced search.** `products/page.tsx` waits 400 ms after the last keystroke / filter change before calling `fetchListProducts`, which sends the filters to Postgres (`ilike`, `eq`, `order`) — filtering is done in the database, not in JS.

---

## 6. Authentication – how it works end to end

### 6.1 The two identities

Supabase keeps credentials in the **`auth.users`** table (managed by Supabase, not directly queryable from the client). This app adds its own **`public.users`** profile table that stores name, phone and — critically — the **role**. The two are linked by:

```
public.users.auth_user_id  ──▶  auth.users.id     (= auth.uid() inside RLS policies)
```

`auth.uid()` is a Postgres function Supabase provides: it returns the id of the user whose JWT came with the request, or `NULL` for anonymous requests. Every policy in section 10 is built on it.

### 6.2 Registration flow (`registerUserFns`)

```mermaid
sequenceDiagram
  participant U as User
  participant F as RegisterForm (yup)
  participant S as useAuthStore
  participant FN as registerUserFns
  participant A as Supabase Auth
  participant DB as public.users
  U->>F: name, email, phone, password
  F->>F: validate (8+ chars, upper, lower, digit, special; Indian mobile 6-9xxxxxxxxx)
  F->>S: userRegister(data)
  S->>FN: registerUserFns(data)
  FN->>A: auth.signUp({email, password})
  A-->>FN: auth user (id)
  FN->>DB: insert {name,email,phone,role:'user',auth_user_id}
  DB-->>FN: ok / RLS error
  FN-->>S: {success, message}
  S-->>F: switch dialog to Login mode
```

Notes:
1. If **email confirmation** is enabled in Supabase (Auth → Providers → Email), `signUp` returns a user **without a session**. The next `insert` then runs as the `anon` role, so the INSERT policy in section 10 must allow it (the provided one does, with a check that the row can only be created as role `user`). The cleaner solution is a database trigger — see [section 10.6](#106-recommended-create-the-profile-with-a-trigger).
2. The current code **also inserts the plain-text password into `public.users`**. This is a serious problem — see [section 14](#14-security-review--read-this-before-going-live). Remove it.

### 6.3 Login flow (`loginUserFns`)

```mermaid
sequenceDiagram
  participant U as User
  participant FN as loginUserFns
  participant A as Supabase Auth
  participant DB as public.users
  participant C as Cookies
  U->>FN: email + password
  FN->>A: auth.signInWithPassword
  A-->>FN: session (access_token, refresh_token) + user
  FN->>DB: select * from users where auth_user_id = <uid> (single)
  DB-->>FN: profile incl. role
  FN->>C: set token, role, user (7 days, path=/)
  FN-->>U: success → admin/vendor → /admin/dashboard, user → /
```

Two places hold the session after login:

| Where | What | Who uses it |
|---|---|---|
| **supabase-js internal storage** (localStorage in the browser) | access token + refresh token, auto-refreshed | Every Supabase request attaches the JWT automatically, so RLS sees `auth.uid()` |
| **Cookies** `token`, `role`, `user` (set by `cookies-next`, 7-day `maxAge`) | copy of the access token, role string, profile JSON | `middleware.ts` (server side, cannot read localStorage) and the Zustand store on page reload |

> The JWT access token normally expires after 1 hour (Supabase default) and supabase-js refreshes it silently. The `token` **cookie is not refreshed**, so after the first refresh it is stale. The middleware only checks that the cookie *exists*, so this does not break anything today, but it is another sign the cookie should not be treated as proof of identity.

### 6.4 Logout (`logoutUserFns`)
Calls `supabase.auth.signOut()`, deletes the three cookies, and the store resets `user/role/token` to `null`.

### 6.5 Making authentication "active" in Supabase – checklist

In the Supabase dashboard:

1. **Authentication → Providers → Email**: enable *Email* provider. Decide on *Confirm email*:
   - ON (production): users must click the link before they can sign in. Set **Authentication → URL Configuration → Site URL** and *Redirect URLs* to your domain.
   - OFF (quick local dev): `signUp` returns a session immediately.
2. **Authentication → Policies / Password**: match the app's rules (min length 8) so server and form agree.
3. **Project Settings → API**: copy *Project URL* and the *publishable (anon)* key into `.env.local`. **Never** put the `service_role` / secret key in a `NEXT_PUBLIC_` variable — it bypasses RLS completely.
4. **Table Editor → Enable RLS** on `users`, `products`, `category` (the SQL in section 10 does this).
5. **Grants** (section 10.1) — RLS decides *which rows*, grants decide *whether the role may touch the table at all*. You need both.

---

## 7. Route protection and role-based UI

### 7.1 `src/middleware.ts`

Matcher: `/admin/:path*`. Logic:

| Step | Condition | Result |
|---|---|---|
| 1 | no `token` cookie | redirect `/` |
| 2 | `role` cookie missing or not in `user/admin/vendor` | redirect `/` |
| 3 | role = `admin` | allow everything under `/admin` |
| 4 | role = `user` | redirect `/` |
| 5 | role = `vendor` | allow only `/admin/dashboard` and `/admin/products`, otherwise redirect to `/admin/dashboard` |

> In **Next.js 16** the `middleware` file convention was renamed to **`proxy`** (`src/proxy.ts`, exported function `proxy`). `middleware.ts` still works but is deprecated — check the Next.js 16 upgrade notes for your exact version and rename when convenient.

### 7.2 UI-level filtering
- `Sidebar.tsx` shows menu items only if the user's role is in each item's `roles` array (admin: all four; vendor: dashboard + products).
- `Header.tsx` shows a *Dashboard* link only for admin/vendor.
- `admin/products/page.tsx` shows the publish `Switch` only when `user.role === 'admin'`.

### 7.3 Why this is not enough on its own
Cookies are written by browser JavaScript and can be edited in DevTools. Someone can set `role=admin` and `token=anything` and get past the middleware to see the admin *screens*. What stops them from reading or changing data is **RLS** (section 10): every query is evaluated against the real JWT, regardless of what the cookies say. That is why the policies below are not optional.

---

## 8. Supabase in depth

### 8.1 The client
`src/lib/supbaseClient.ts` creates one browser client:

```ts
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

Every call uses the **publishable (anon) key**. Which Postgres role handles the request depends on whether a JWT is attached:

| Situation | Postgres role | `auth.uid()` |
|---|---|---|
| Not logged in | `anon` | `NULL` |
| Logged in | `authenticated` | the user's UUID |
| Dashboard / service key | `service_role` / `postgres` | bypasses RLS |

### 8.2 Two layers of permission (the part that confuses most people)

A request to `/rest/v1/products` passes **both** checks:

```
1. GRANT  ─ may this Postgres role run SELECT/INSERT/UPDATE on this table at all?
2. RLS    ─ for each row, does a policy's USING / WITH CHECK expression return true?
```

Your code comments reflect exactly this: lines such as `GRANT SELECT ON TABLE public.category TO anon, authenticated;` are layer 1, and the `EXISTS (... role = 'admin')` fragments are layer 2. A missing grant gives *"permission denied for table …"*; a missing policy gives **empty results or silently 0 updated rows** (no error!).

Also note the comment in your code: the role attributes shown in the dashboard (`bypassrls`, `login`…) are **role attributes, not table permissions** — table permissions are the `GRANT`s.

### 8.3 `USING` vs `WITH CHECK`

| Clause | Applied to | Meaning |
|---|---|---|
| `USING (expr)` | existing rows (SELECT, UPDATE, DELETE) | which rows are *visible / targetable* |
| `WITH CHECK (expr)` | new / modified rows (INSERT, UPDATE) | what the row must look like *after* the write |

Example from your own comments: the admin may update a user row (`USING` admin-exists) **and** the resulting row must still have a valid role (`WITH CHECK role in (...)`).

### 8.4 The recursion trap
A policy on `public.users` that does `select ... from public.users` to check "is the caller an admin" re-triggers the same policy → **`infinite recursion detected in policy for relation "users"`**. Your commented policies use `EXISTS (SELECT 1 FROM public.users ...)`, which is exactly this pattern on the `users` table itself. The fix is a `SECURITY DEFINER` helper function (section 10.2) that reads the role bypassing RLS. All policies below use it.

---

## 9. Database schema (SQL)

Reconstructed from the queries in `service/helper/*.ts`. Column names are case-sensitive: `"isPublished"` is quoted camelCase in your code, so it must be quoted in SQL.

```sql
-- ========== extensions ==========
create extension if not exists "pgcrypto";   -- gen_random_uuid()

-- ========== users (profile + role) ==========
create table if not exists public.users (
  id            uuid primary key default gen_random_uuid(),
  auth_user_id  uuid not null unique
                references auth.users (id) on delete cascade,
  name          text not null,
  email         text not null unique,
  phone         text,
  role          text not null default 'user'
                check (role in ('user', 'vendor', 'admin')),
  created_at    timestamptz not null default now()
  -- NOTE: no "password" column. Auth stores hashed passwords in auth.users.
);

-- ========== category ==========
create table if not exists public.category (
  id            uuid primary key default gen_random_uuid(),
  name          text not null unique,
  "desc"        text,
  image         text,                       -- public URL from storage
  "isPublished" boolean not null default true,
  created_at    timestamptz not null default now()
);

-- ========== products ==========
create table if not exists public.products (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  category      text not null,              -- stores the category NAME (see note)
  price         numeric(12,2) not null check (price >= 0),
  image         text,
  "isPublished" boolean not null default false,
  auth_user_id  uuid not null
                references public.users (auth_user_id) on delete cascade,
  created_at    timestamptz not null default now()
);

create index if not exists products_published_name_idx
  on public.products ("isPublished", name);
create index if not exists products_owner_idx
  on public.products (auth_user_id);
create index if not exists products_category_idx
  on public.products (category);
```

Design notes:

- **`products.auth_user_id → users.auth_user_id`** is what makes this query work:
  ```ts
  .select("*, creator:users(id, auth_user_id, name, email, role)")
  ```
  PostgREST needs a foreign key to auto-join. It requires `users.auth_user_id` to be `UNIQUE` (done above). If you have more than one FK between the tables, name it explicitly: `creator:users!products_auth_user_id_fkey(...)` (the commented-out version in your code).
- **`price` as text vs numeric.** The yup schema and the `Product` interface treat price as a **string**. Postgres will cast `"499"` into `numeric` on insert, so a `numeric` column works and lets you sort / sum correctly. Prefer `numeric`.
- **`products.category` stores the category name**, not an id (the filter dropdown uses `value={category.name}`). Renaming a category would orphan products. For a stronger design use `category_id uuid references category(id)`.

---

## 10. Row Level Security policies (SQL)

### 10.1 Enable RLS and grants

```sql
alter table public.users    enable row level security;
alter table public.category enable row level security;
alter table public.products enable row level security;

-- layer 1: table privileges
grant usage on schema public to anon, authenticated;

grant select                         on public.category to anon, authenticated;
grant insert, update                 on public.category to authenticated;

grant select                         on public.products to anon, authenticated;
grant insert, update                 on public.products to authenticated;

grant select, update                 on public.users    to authenticated;
grant insert                         on public.users    to anon, authenticated; -- only needed if you keep the client-side profile insert
```

These match the `GRANT` statements hinted at in your code comments (`SELECT` for `anon, authenticated` on `category` and `products`; `INSERT`/`UPDATE` for `authenticated`).

### 10.2 Helper functions (avoids the recursion trap)

```sql
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.users where auth_user_id = auth.uid()
$$;

revoke all on function public.current_user_role() from public;
grant execute on function public.current_user_role() to anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where auth_user_id = auth.uid() and role = 'admin'
  )
$$;

grant execute on function public.is_admin() to anon, authenticated;
```

`SECURITY DEFINER` runs as the function owner, so it can read `public.users` without re-entering RLS. `set search_path = public` is required for safe definer functions.

### 10.3 Policies: `users`

```sql
-- Read your own profile (login does: select * where auth_user_id = uid)
create policy "users: read own profile"
on public.users for select to authenticated
using (auth_user_id = auth.uid());

-- Admin can read everyone (admin/users page)
create policy "users: admin reads all"
on public.users for select to authenticated
using (public.is_admin());

-- Vendors/admins' names appear next to products via the "creator" join.
-- Without this, a vendor cannot read their own row?  They can (policy 1).
-- But ADMIN needs all creators -> covered by policy 2.

-- Registration insert: a person may create ONLY their own profile, ONLY as 'user'
create policy "users: self signup as user"
on public.users for insert to anon, authenticated
with check (role = 'user');
-- If you move profile creation to a trigger (10.6), DROP this policy and the INSERT grant.

-- Admin changes roles (admin/users page)
create policy "users: admin updates roles"
on public.users for update to authenticated
using (public.is_admin())
with check (
  auth_user_id is not null
  and role in ('admin', 'vendor', 'user')
);
```

This is the completed version of the fragment in your `user.function.ts` comments:

```
USING ( EXISTS ( SELECT 1 FROM public.users AS admin_user
                 WHERE admin_user.auth_user_id = auth.uid() AND admin_user.role = 'admin' ) )
WITH CHECK ( auth_user_id IS NOT NULL AND role IN ('admin','vendor','user') );
```

> **Self-promotion risk:** there is deliberately **no** policy that lets a normal user `UPDATE` their own row. If you add a "edit my profile" feature, restrict columns (see 14.3) or they could set `role = 'admin'` on themselves.

### 10.4 Policies: `category`

```sql
-- Public sees only published; admin sees all
create policy "category: public reads published"
on public.category for select to anon, authenticated
using ("isPublished" = true);

create policy "category: admin reads all"
on public.category for select to authenticated
using (public.is_admin());

-- Only admin creates / publishes
create policy "category: admin inserts"
on public.category for insert to authenticated
with check (public.is_admin());

create policy "category: admin updates"
on public.category for update to authenticated
using (public.is_admin())
with check (public.is_admin());
```

Policies of the same command are OR-ed together: a row is visible if *either* "published" *or* "admin" matches. The code relies on this — `getAdminCategoryListFns` selects `*` with no filter and expects admins to get everything, while `getCategoryListFns` adds `.eq("isPublished", true)`.

> Your original code only documented a category **update** policy and a **select grant**; **creating** a category also needs an INSERT policy, otherwise `createCategoryFns` fails with *new row violates row-level security policy*.

### 10.5 Policies: `products`

```sql
-- Public: published products only
create policy "products: public reads published"
on public.products for select to anon, authenticated
using ("isPublished" = true);

-- Vendor: their own products (published or not)
create policy "products: vendor reads own"
on public.products for select to authenticated
using (auth_user_id = auth.uid());

-- Admin: everything
create policy "products: admin reads all"
on public.products for select to authenticated
using (public.is_admin());

-- Admin and vendor can create, but only as themselves
create policy "products: staff insert own"
on public.products for insert to authenticated
with check (
  auth_user_id = auth.uid()
  and public.current_user_role() in ('admin', 'vendor')
);

-- Only admin publishes / unpublishes
create policy "products: admin updates"
on public.products for update to authenticated
using (public.is_admin())
with check (public.is_admin());
```

This is the completed form of the fragments in `product.function.ts`:

```
auth_user_id = auth.uid() AND EXISTS ( SELECT 1 FROM public.users AS u
   WHERE u.auth_user_id = auth.uid() AND u.role IN ('admin','vendor') )   -- INSERT
EXISTS ( ... u.role = 'admin' )                                            -- UPDATE
```

**Force new products to start unpublished** (the client sends `isPublished: false`, but a vendor could send `true` using the API directly). Add a trigger:

```sql
create or replace function public.force_unpublished_for_vendor()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.current_user_role() = 'vendor' then
    new."isPublished" := false;
  end if;
  return new;
end $$;

create trigger products_vendor_unpublished
before insert on public.products
for each row execute function public.force_unpublished_for_vendor();
```

### 10.6 Recommended: create the profile with a trigger

Doing `signUp` then a separate client-side `insert` has two weaknesses: it fails if confirmation is on and RLS blocks `anon`, and it lets the client send whatever it wants (including the password). A trigger on `auth.users` is atomic and trusted:

```sql
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (auth_user_id, email, name, phone, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'phone',
    'user'                      -- role is NEVER taken from client data
  );
  return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
```

Then change `registerUserFns` to pass the extra fields as metadata and remove the manual insert:

```ts
const { data: authData, error } = await supabase.auth.signUp({
  email: data.email,
  password: data.password,
  options: { data: { name: data.name, phone: data.phone } },
});
if (error) throw error;
return { success: true, message: "Register Successfully", data: authData };
```

After that you can drop the `"users: self signup as user"` policy and the `INSERT` grant on `users`.

### 10.7 Testing policies

In the SQL Editor you can impersonate a user:

```sql
-- act as an anonymous visitor
set local role anon;
select count(*) from public.products;          -- only published

-- act as a specific logged-in user
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"<auth_user_id-uuid>","role":"authenticated"}', true);
select * from public.users;                    -- only own row (unless admin)

reset role;
```

Also use **Authentication → Policies** and the **Database → Advisors** (Security) page in the dashboard; it flags tables without RLS.

---

## 11. Storage buckets and policies

The code uploads to two buckets and reads **public URLs**:

| Bucket | Used by | Path |
|---|---|---|
| `category-image` | `createCategoryFns` | `<uuid>.<ext>` |
| `product-image` | `createProductFns` | `<uuid>.<ext>` |

`next.config.ts` allows `next/image` to load from `https://<project>.supabase.co/storage/v1/object/public/**`, so the buckets must be **public**.

```sql
insert into storage.buckets (id, name, public)
values ('category-image', 'category-image', true),
       ('product-image',  'product-image',  true)
on conflict (id) do nothing;

-- Anyone can view (public bucket serves files via the public URL anyway)
create policy "images: public read"
on storage.objects for select
using (bucket_id in ('category-image', 'product-image'));

-- Category images: admin only
create policy "category-image: admin upload"
on storage.objects for insert to authenticated
with check (bucket_id = 'category-image' and public.is_admin());

-- Product images: admin or vendor
create policy "product-image: staff upload"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'product-image'
  and public.current_user_role() in ('admin', 'vendor')
);
```

Optional hardening in the bucket settings: *Restrict file size* (e.g. 2 MB) and *Allowed MIME types* (`image/png, image/jpeg, image/webp`). The client currently performs **no** size / type validation on the upload (the yup rule is only `mixed().required()`).

---

## 12. Every query the app runs

| Function (file) | Supabase call | Role needed | Policy that allows it |
|---|---|---|---|
| `registerUserFns` (auth) | `auth.signUp` | anon | Auth provider enabled |
| | `from('users').insert({...})` | anon / authenticated | "self signup as user" (or trigger) |
| `loginUserFns` | `auth.signInWithPassword` | anon | – |
| | `from('users').select('*').eq('auth_user_id', uid).single()` | authenticated | "read own profile" |
| `logoutUserFns` | `auth.signOut` | authenticated | – |
| `getAdminCategoryListFns` | `from('category').select('*')` | authenticated (admin) | "admin reads all" |
| `getCategoryListFns` | `from('category').select('*').eq('isPublished', true)` | anon / authenticated | "public reads published" |
| `createCategoryFns` | `storage.from('category-image').upload` + `getPublicUrl` | admin | storage insert policy |
| | `from('category').insert({name, desc, isPublished:true, image})` | admin | "admin inserts" |
| `updateCategoryStatusFns` | `from('category').update({isPublished:!x}).eq('id', id)` | admin | "admin updates" |
| `getAdminProductsFns` | `auth.getUser()` → `users.select('role')` → `products.select('*, creator:users(...)')` (+ `.eq('auth_user_id', uid)` for vendors) | admin / vendor | "admin reads all", "vendor reads own", "read own profile" |
| `getProductsFns` | `products.select('*').eq('isPublished', true)` + optional `.ilike('name', '%q%')`, `.eq('category', c)`, `.order('name')` | anon | "public reads published" |
| `createProductFns` | storage upload to `product-image`, then `products.insert({... isPublished:false, auth_user_id})` | admin / vendor | "staff insert own" |
| `updateProductStatusFns` | `products.update({isPublished:!x}).eq('id', id)` | admin | "admin updates" |
| `getUserListFns` | `users.select('*').neq('role','admin')` | admin | "admin reads all" |
| `updateRoleFns` | `users.update({role}).eq('id', id)` | admin | "admin updates roles" |

### Handy equivalent SQL

```sql
-- public product listing with search + category filter + sort (what getProductsFns builds)
select *
from public.products
where "isPublished" = true
  and name ilike '%phone%'
  and category = 'Electronics'
order by name asc;

-- admin products with creator (what getAdminProductsFns builds)
select p.*, u.name as creator_name, u.role as creator_role
from public.products p
join public.users u on u.auth_user_id = p.auth_user_id;

-- publish a product
update public.products set "isPublished" = true where id = '<uuid>';

-- promote / demote a user
update public.users set role = 'vendor' where email = 'seller@example.com';
```

---

## 13. Feature walkthroughs

### 13.1 Public product browsing (`/products`)
1. Page mounts; the 400 ms debounced effect calls `fetchListProducts()`.
2. The store reads `searchTerm`, `selectedCategory`, `sortOrder` and passes them to `getProductsFns`.
3. Postgres returns only `isPublished = true` rows (RLS + explicit filter).
4. Cards render with `next/image`; price is formatted `₹` with `en-IN`.
5. "Clear Filters" resets the three filters.

> The category dropdown reads `useCategoryStore().categories`, but nothing on this page calls `fetchListCategories()` — the list only fills after the admin `ProductDialog` has been opened in the same session. See [bug #5](#15-known-bugs-and-unfinished-parts).

### 13.2 Vendor creates a product
1. Vendor logs in → cookie `role=vendor` → redirected to `/admin/dashboard`.
2. `/admin/products` → **Add** → `ProductDialog` (name, category, price, image; yup validated).
3. Image uploaded to `product-image` with a random UUID filename; public URL obtained.
4. Row inserted with `isPublished: false` and `auth_user_id = auth.uid()`.
5. Vendor sees only their rows. The product is invisible to the public until an admin flips the switch.

### 13.3 Admin moderation
- `/admin/products`: toggle **Switch** → `updateProductStatusFns` → public site shows/hides the product.
- `/admin/category`: add categories with an image, toggle publish.
- `/admin/users`: change a user to `vendor` (or back to `user`). The dropdown intentionally offers only these two, and the query excludes admins (`neq('role','admin')`), so an admin cannot accidentally demote themselves or another admin.

### 13.4 Role change takes effect when?
The `role` cookie and Zustand `role` are set **at login**. After an admin promotes someone, that person must **log out and log in** (or you add a refresh) before the Sidebar and middleware see the new role. RLS, however, reads the role from the database on every request, so data permissions change immediately.

---

## 14. Security review – read this before going live

Ordered by severity.

### 🔴 14.1 Plain-text passwords stored in `public.users`
`registerUserFns` inserts `password: data.password` into the profile table, and the `User` interface and the admin Users page's `select('*')` return it to the browser. Supabase Auth already stores a salted bcrypt hash in `auth.users`.
**Fix:** remove the `password` field from the insert, the `User` interfaces, and drop the column:
```sql
alter table public.users drop column if exists password;
```
Then **reset passwords for existing accounts**, because the old values have been exposed to every admin and live in your database/backups.

### 🔴 14.2 Authorisation by cookie (`role`, `token`)
Cookies are client-writable, so the middleware can be bypassed by editing them. As long as RLS is correct, data stays safe, but admin screens render for anyone who forges cookies.
**Fix:** use `@supabase/ssr` (already installed) with `createServerClient` in the middleware to refresh the session and call `supabase.auth.getUser()`, then read the role from `public.users` server-side. Also stop storing the access token and profile JSON in JS-readable cookies.

### 🔴 14.3 RLS must exist and be correct
If RLS is off on a table, **anyone with your publishable key can read and write it**. Verify with Dashboard → Advisors. If you ever allow users to edit their own profile, use a column-restricted grant so they cannot touch `role`:
```sql
revoke update on public.users from authenticated;
grant  update (name, phone) on public.users to authenticated;   -- self-service columns
-- admin role changes then go through a SECURITY DEFINER function or RPC
```

### 🟠 14.4 `.env.local` shipped in the zip
It only holds the public URL and publishable key (not catastrophic), but never commit env files or share them in archives. `.gitignore` already ignores `.env*` — keep it that way. If a *secret / service_role* key was ever put in a file or `NEXT_PUBLIC_` variable, rotate it now.

### 🟠 14.5 Silent RLS failures on update
When RLS filters out the row, Supabase returns **no error and 0 rows affected**. `updateProductStatusFns`, `updateCategoryStatusFns` and `updateRoleFns` then report *"updated successfully"* and the UI flips the switch although nothing changed. Add `.select()` and check the result:
```ts
const { data, error } = await supabase
  .from("products").update({ isPublished: !isPublished }).eq("id", id).select();
if (error) throw error;
if (!data?.length) throw new Error("Not allowed or record not found");
```

### 🟡 14.6 Other items
- Add server-side validation: `check (price >= 0)`, unique category names (included above), file size/MIME limits on buckets.
- Remove `console.log` calls that print the login payload (including the password), the auth session and the profile (`auth.function.ts`).
- Enable Supabase Auth **rate limits / CAPTCHA** (Authentication → Attack Protection) for sign-up and sign-in.
- Search uses `ilike '%q%'` — fine, but `%` and `_` typed by the user act as wildcards; escape them if exact matching matters.

---

## 15. Known bugs and unfinished parts

| # | Where | Issue | Suggested fix |
|---|---|---|---|
| 1 | `LoginForm.tsx` | `router.push("admin/dashboard")` is a **relative** path | use `"/admin/dashboard"` |
| 2 | `admin/*` tables | The red "Delete" button (`Delete` icon) has no `onClick`; no delete function exists | add `delete` policies + service functions, or hide the button |
| 3 | `useProductStore` | `isEditMode`, `setEditProduct` and edit-prefill logic exist, but there is no update-product function | implement `updateProductFns` + update policy for owners |
| 4 | `admin/products/page.tsx` | Empty-state text says "No categories found" | change wording |
| 5 | `products/page.tsx` | Category dropdown relies on `categories` that are never fetched on this page | call `fetchListCategories()` in a `useEffect` |
| 6 | `types/type/redux.type.ts` | Imports `@/store/store`, which does not exist → TypeScript error | delete the file (Redux is unused) |
| 7 | `useAuthStore` | `getCookie(...)` and `JSON.parse` run at module load; on the server this can mismatch the client render (hydration warnings) | initialise auth state inside a client `useEffect`, or use `@supabase/ssr` |
| 8 | `useAuthStore.userRegister` | No `isLoading` reset race; after success the dialog flips to Login mode but the email is not pre-filled | minor UX |
| 9 | `addCategory` / `addProduct` | The list is refetched even when the create failed | refetch only on success |
| 10 | `Category` interface | declares `image: File` but the DB returns a URL string; also `imageurl?` is unused | `image: string` |
| 11 | `package.json` | Wrong project name; unused Appwrite / Redux / axios packages | clean up |
| 12 | Stub pages | Home, About, Contact, Product detail (`/products/[id]`), Dashboard, Settings are placeholders | build them |
| 13 | `layout.tsx` | Metadata still says "Learning NextJS Routing…" | rename |
| 14 | Admin pages | `'Crateted'` typo in table headers; header "Role" column lists the creator's role | polish |

---

## 16. Roadmap and troubleshooting

### Suggested next steps
1. Fix section 14 items 1–3 (passwords, server-side session checks, verified RLS).
2. Product detail page (`/products/[id]`) using `select('*').eq('id', id).eq('isPublished', true).single()`.
3. Edit / delete for products and categories with matching policies.
4. Dashboard metrics via SQL views or RPC (`count(*) group by "isPublished"`, products per vendor).
5. Pagination (`.range(from, to)`) and `numeric` price filtering.
6. Move reads of public data into **Server Components** to use Next.js caching.

### Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `permission denied for table products` | missing `GRANT` | run section 10.1 |
| Query returns `[]` but rows exist | RLS blocks the role / user not logged in | check policies, check the session |
| `new row violates row-level security policy` | no INSERT policy, or `WITH CHECK` false (e.g. `auth_user_id` ≠ `auth.uid()`, role not admin/vendor) | review 10.3–10.5 |
| `infinite recursion detected in policy for relation "users"` | policy queries `users` directly | use `is_admin()` / `current_user_role()` |
| Switch toggles but reverts after refresh | RLS filtered the update (0 rows, no error) | see 14.5, check admin role in DB |
| `Could not find a relationship between 'products' and 'users'` | missing FK | add the FK from section 9 and reload the schema cache (`notify pgrst, 'reload schema';`) |
| `Invalid src prop … hostname is not configured` | image host not in `next.config.ts` | update `remotePatterns` |
| Registered, can't log in | email confirmation is ON | confirm the email or disable confirmation in dev |
| Redirected to `/` from `/admin` after login | cookies not set (blocked) or role is `user` | check cookies in DevTools and the DB role |
| Image upload fails | bucket missing / not public / no storage policy | run section 11 |

---

*Section 9–11 SQL was reconstructed from the application code; review it against your live database before running it on production data.*



---
## 🙋‍♂️ Author

Made with ❤️ by Tanmay Shil
GitHub: [@TanmayShil](https://github.com/TanmayShil)


