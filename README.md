# TaskStream

Marketing site for **TaskStream** — a full-stack operations agency offering
Finance & FP&A, Data & Dashboards, Workflow Automation, and Product & Ops.

Built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and
**Framer Motion**. Dark, gradient-driven design with scroll animations.

## Local development

```bash
npm install
npm run dev      # http://localhost:3000
```

## Production build

```bash
npm run build
npm start
```

## Deploy on Vercel

1. Push this repo to GitHub.
2. In Vercel, "Add New → Project" and import the repo.
3. Framework preset auto-detects **Next.js** — no config needed. Click **Deploy**.

## Editing content

- Copy and services: `components/Services.tsx`
- Track record / metrics: `components/Impact.tsx`
- Founders: `components/Team.tsx`
- Contact links (email / LinkedIn): `components/Contact.tsx` and `components/Footer.tsx`
- Colors and animations: `tailwind.config.ts` and `app/globals.css`

## Live tools (functional demos)

Three working tools double as portfolio pieces:

- `/tools/invoice-extractor` — AI invoice & document extraction (browser parser + optional OpenAI key)
- `/tools/valuation` — DCF + comparables business valuation with sensitivity grid
- `/tools/real-estate-model` — buy-to-let underwriting: cap rate, cash-on-cash, IRR, projection

## Assets

- `public/downloads/` — sample deliverables (real-estate Excel model, valuation PDF one-pager)
- `public/snapshots/` — portfolio snapshot images (also used for Upwork uploads)
