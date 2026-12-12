# Campus Delivery

**Campus Food Delivery Platform + Logistics Engine**

Full-stack platform for university campuses: food ordering, vendor management, rider dispatch, campus zones, and payments.

**Live repo:** https://github.com/Syl-Sichi/campus-delivery

---

## Features

- Multi-role auth (Customer / Vendor / Rider / Admin)
- Vendor menu CRUD + availability toggle
- Customer ordering with cart & order tracking
- Rider dispatch (accept → pick up → deliver)
- Admin overview, vendors, riders, zones
- Paystack payment initialization + webhook
- Campus zones foundation
- Seed data with demo accounts

---

## Tech Stack

- Next.js 15 (App Router)
- PostgreSQL + Prisma
- Auth.js (NextAuth v5)
- Tailwind CSS + shadcn-style components
- Zustand (cart)
- Paystack (payments)

---

## 1. Run Locally

### Prerequisites
- Node.js 18+
- PostgreSQL database (local or [Neon](https://neon.tech) free tier)

### Steps

```bash
git clone https://github.com/Syl-Sichi/campus-delivery.git
cd campus-delivery
npm install

cp .env.example .env
# Edit .env → set DATABASE_URL and AUTH_SECRET

npx prisma db push
npm run db:seed

npm run dev
```

Open http://localhost:3000

### Demo Accounts

| Role     | Email                        | Password     |
|----------|------------------------------|--------------|
| Customer | student@university.edu       | customer123  |
| Vendor   | canteen@university.edu       | vendor123    |
| Rider    | rider@university.edu         | rider123     |
| Admin    | admin@campusdelivery.local   | admin123     |

---

## 2. Deploy to Vercel + Neon

1. Create a free Postgres database on [Neon](https://neon.tech) → copy the connection string.
2. Push the repo to GitHub (already done).
3. Go to [Vercel](https://vercel.com) → New Project → Import `campus-delivery`.
4. Add Environment Variables:
   - `DATABASE_URL` = your Neon connection string
   - `AUTH_SECRET` = long random string
   - `AUTH_URL` = your Vercel URL (e.g. https://campus-delivery.vercel.app)
   - `NEXT_PUBLIC_APP_URL` = same as AUTH_URL
   - (Optional) `PAYSTACK_SECRET_KEY` + `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`
5. Deploy.
6. After first deploy, run migrations/seed from your machine pointing at the production `DATABASE_URL`:
   ```bash
   DATABASE_URL="your-neon-url" npx prisma db push
   DATABASE_URL="your-neon-url" npm run db:seed
   ```

---

## 3. Project Structure

```
app/
  (auth)/          Login & Register
  (customer)/      Student ordering experience
  (vendor)/        Vendor dashboard + menu management
  (rider)/         Rider app
  (admin)/         Admin panel
  api/             Auth, Orders, Payments, Rider, Vendor menu
components/        UI + role-specific components
lib/               Auth, DB, utils
prisma/            Schema + seed
store/             Cart (Zustand)
```

---

## 4. Payments (Paystack)

- Set `PAYSTACK_SECRET_KEY` in `.env`
- Frontend can call `POST /api/payments/initialize` with `{ orderId }`
- Redirect user to the returned `authorization_url`
- Webhook at `/api/payments/webhook` auto-confirms paid orders

Without keys the API returns a mock response so local development still works.

---

## 5. Roadmap / Next Improvements

- [x] Vendor menu management
- [x] Admin dashboard
- [x] Paystack foundation
- [ ] Real-time (Socket.io / polling refresh)
- [ ] Campus map + better zone matching
- [ ] Locker network
- [ ] Mobile apps (React Native)
- [ ] Flutterwave alternative

---

## License

MIT
