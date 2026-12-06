# Օրակարգ — Kanban առաջադրանքների տախտակ

Full-stack վեբ հավելված. գրանցում/մուտք, առաջադրանքների ավելացում, խմբագրում, ջնջում,
drag-and-drop սյունակների միջև (Սպասվող → Ընթացքում → Կատարված), կարևորություն,
վերջնաժամկետ, որոնում և առաջընթացի գոտի։

**Live:** <ԱՎԵԼԱՑՐՈՒ ՀՂՈՒՄԸ>
**GitHub:** <ԱՎԵԼԱՑՐՈՒ REPO-Ի ՀՂՈՒՄԸ>

## Տեխնոլոգիաներ
- Frontend + Backend՝ Next.js 14 (App Router, API routes)
- Տվյալների բազա՝ PostgreSQL (Neon)
- Auth՝ bcrypt + JWT httpOnly cookie
- Deploy՝ Vercel

## Լոկալ գործարկում
1. `npm install`
2. Պատճենիր `.env.example`-ը `.env.local` և լրացրու `DATABASE_URL`, `AUTH_SECRET`
3. Neon SQL Editor-ում Run արա `schema.sql`
4. `npm run dev` -> http://localhost:3000
