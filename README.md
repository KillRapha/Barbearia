# Barber Booking (Mobile First)

Stack: Next.js (App Router) + React + TypeScript + Tailwind + Node.js + PostgreSQL + Prisma

## 1) Setup
1. `npm i`
2. Crie `.env` baseado em `.env.example`
3. `npm run prisma:migrate -- --name init`
4. `npm run db:seed`
5. `npm run dev`

## 2) Login
- CPF + senha (sem e-mail).
- CPF é validado e normalizado (somente números).
