# Expense Splitter

A modern, responsive expense-splitting web app built with Next.js, React, TypeScript, Tailwind CSS, and Supabase. Create groups, add expenses, track who owes whom, and view settlements and stats.

## Features
- Create and manage groups
- Add expenses with payer/split details
- Automatic per-person balances and settlements
- Dashboard with charts and stats
- Email/password auth via Supabase
- Dark mode and accessible UI components

## Tech Stack
- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4, shadcn-style UI components (Radix primitives)
- Supabase (Auth + Database/Postgres)

## Getting Started

### Prerequisites
- Node.js 18+ (LTS recommended)
- Package manager: npm or pnpm
- Supabase project (for auth and DB)

### 1) Install dependencies
```bash
# with npm
npm install

# or with pnpm
pnpm install
```

### 2) Configure environment variables
Create a file named `.env.local` in the project root:
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```
Never commit real secrets. The repo's `.gitignore` already excludes `.env*`.

### 3) Run the app in development
```bash
# with npm
npm run dev

# or with pnpm
pnpm dev
```
Visit http://localhost:3000

### 4) Build for production
```bash
# with npm
npm run build && npm start

# or with pnpm
pnpm build && pnpm start
```

## Project Structure (high level)
- `app/` Next.js app router pages/layouts
- `components/` UI and feature components
- `hooks/` Reusable React hooks
- `lib/` Utilities and Supabase client
- `public/` Static assets
- `styles/` Global styles

## Scripts
- `dev` Start dev server
- `build` Create production build
- `start` Run production server
- `lint` Lint the codebase

## Deployment
- Supports Vercel out of the box.
- Provide the same env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in your hosting platform.

## Contributing
PRs are welcome. Please open an issue to discuss changes.

## License
MIT
