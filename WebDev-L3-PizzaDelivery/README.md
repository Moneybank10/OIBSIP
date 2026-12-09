# 🍕 Pizza Palace: Full-Stack Pizza Delivery Application

> Internship project for **Oasis Infobyte**: Web Development & Design, Level 3.

Pizza Palace is a full-stack ordering platform with separate customer and admin experiences. Customers can order ready-made pizzas or build their own, pay through Paystack (test mode), and watch their order move from the kitchen to delivery. Admins manage orders and ingredient stock, and get an email when stock runs low.

| | |
|---|---|
| **Live app** | https://pizza-palace1.vercel.app |
| **API health check** | https://oibsip-xkt1.onrender.com/api/health |
| **Demo video** | https://lnkd.in/p/dCaydbDY |
| **Author** | TAOFEEK OLAWALE FOLORUNSO ([GitHub](https://github.com/Moneybank10), [LinkedIn]https://www.linkedin.com/in/taofeek-folorunso-3aa98835b) |

> **Note:** The free Render server sleeps when unused, so the first request can take up to a minute. Please be patient while it wakes up.

## Try it

| Role | Where to log in | Email | Password |
|---|---|---|---|
| Customer | `/login` | Tao@gmail.com | Tao@gmail.com2026 |
| Admin | `/admin/login` | taofeekfolorunso2024@gmail.com | Moneybank/10 |

- Verification and password-reset emails are sent to a **Mailtrap test inbox** (not to real addresses), so please use the demo accounts above instead of registering a new one.
- Payments run in **Paystack test mode**, so no real money is used. At checkout, use Paystack's test card: `4084 0840 8408 4081`, any future expiry date, CVV `408` (if a PIN or OTP is requested, test mode accepts the values Paystack shows; see Paystack's test-card documentation if the card changes).

## Screenshots

| Menu | Build your own pizza |
|---|---|
| ![Menu](screenshots/01-menu.png) | ![Pizza builder](screenshots/02-builder.png) |

| Order summary | Paystack checkout |
|---|---|
| ![Order summary](screenshots/03-summary.png) | ![Paystack checkout](screenshots/04-paystack.png) |

| Live order tracking | Admin orders |
|---|---|
| ![Order tracking](screenshots/05-tracking.png) | ![Admin orders](screenshots/06-admin-orders.png) |

| Admin inventory (low stock highlighted) | Low-stock email |
|---|---|
| ![Admin inventory](screenshots/07-admin-inventory.png) | ![Low stock email](screenshots/08-low-stock-email.png) |

## Features

**Customers**
- Register with **email verification**, log in with **JWT** authentication, and reset a forgotten password by email link
- Dashboard with ready-made pizzas, prices in naira, and a "sold out" state when ingredients run out
- **Custom pizza builder** in four steps: base (5 options), sauce (5 options), cheese, and vegetables (multi-select)
- Order summary page before payment
- **Paystack checkout** (test mode)
- **Live order tracking** (Order received → In the kitchen → Sent to delivery), updated by polling every 5 seconds

**Admins**
- Separate admin login (the admin account is created by a seed script, never through registration)
- Order panel: see paid orders, filter by status, and move each order forward one step at a time
- Inventory dashboard with **manual stock updates** and an adjustable low-stock threshold for each ingredient
- Stock is **reduced automatically** when a payment is confirmed
- A scheduled job (**node-cron**) emails the admin when an ingredient falls below its threshold, once per drop

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Tailwind CSS |
| Backend | Node.js, Express (ES modules) |
| Database | MongoDB Atlas with Mongoose |
| Auth | JWT, bcrypt password hashing |
| Payments | Paystack (test mode) |
| Email | Nodemailer (Mailtrap sandbox in this demo) |
| Scheduling | node-cron |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

## How a payment works

1. The customer reviews the order. The **server** calculates the price from the database, and the browser never sends a price.
2. The server initializes a Paystack transaction with the order's unique reference and redirects the customer to Paystack's checkout.
3. After payment, Paystack sends the customer back to the app, and the server **verifies the reference directly with Paystack** instead of trusting the browser.
4. Paystack also sends a **webhook** to the server, as a backup if the customer closes the tab early.
5. Both paths run the same settle function. It checks the amount and currency, marks the order paid **exactly once**, and reduces stock.

## Security and engineering decisions

- Passwords are hashed with bcrypt, and API responses never include hashes
- Verification and reset tokens are random, expire, and are stored only as **SHA-256 hashes**
- Login errors are deliberately vague ("Invalid email or password"), and forgot-password gives the same response whether or not the email exists
- Prices are always computed on the server, and inputs are type-checked to block NoSQL injection
- Money is stored as **whole numbers in kobo**, which avoids floating-point rounding bugs
- Paystack webhooks are authenticated with an **HMAC-SHA512 signature** over the raw request body, compared in constant time
- Payment settlement is **idempotent**: an atomic "pending to paid" update means duplicate webhooks or double verification can't reduce stock twice
- Users can only read their own orders, and admin routes are protected by role-checking middleware
- Order status can only move forward one step at a time, and only for paid orders
- Secrets live in environment variables and are never committed. Development and production use separate databases.
- The payment provider is isolated in one file (`server/src/services/paystack.js`), so it can be replaced without touching the rest of the app

## API overview

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `/login`, `/admin/login`, `/verify-email`, `/resend-verification`, `/forgot-password`, `/reset-password`; `GET /api/auth/me` |
| Menu (public) | `GET /api/menu/pizzas`, `GET /api/menu/ingredients` |
| Orders (logged in) | `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`, `POST /api/orders/:id/pay` |
| Payments | `POST /api/payments/verify` (logged in), `POST /api/payments/webhook` (Paystack signature) |
| Admin | `GET/POST /api/admin/ingredients`, `PATCH /api/admin/ingredients/:id`, `GET/POST /api/admin/pizzas`, `PATCH /api/admin/pizzas/:id`, `GET /api/admin/orders`, `PATCH /api/admin/orders/:id/status` |

## Project structure

```
WebDev-L3-PizzaDelivery/
├── client/                 React frontend
│   └── src/
│       ├── components/     Layouts, navbar, route guards, shared UI
│       ├── pages/          Auth, menu, builder, checkout, admin pages
│       ├── api.js          Fetch wrapper that attaches the JWT
│       └── AuthContext.jsx Login state shared across the app
└── server/                 Express backend
    └── src/
        ├── config/         Database connection
        ├── controllers/    Request handlers
        ├── jobs/           Scheduled low-stock email job
        ├── middleware/     Auth, admin check, error handling
        ├── models/         Mongoose models (User, Ingredient, Pizza, Order)
        ├── routes/         URL definitions
        ├── seed/           Admin and menu seed scripts
        ├── services/       Paystack adapter and payment settlement
        └── utils/          Tokens, email, pricing helpers
```

## Run it locally

**Requirements:** Node.js 18 or newer, a free MongoDB Atlas cluster, Paystack test keys, and a Mailtrap sandbox inbox.

```bash
git clone https://github.com/Moneybank10/OIBSIP.git
cd OIBSIP/WebDev-L3-PizzaDelivery

# Backend
cd server
npm install
cp .env.example .env      # then fill in the values below
npm run seed:menu         # creates ingredients and pizzas
npm run seed:admin        # creates the admin account
npm run dev               # runs on http://localhost:5000

# Frontend (in a new terminal)
cd client
npm install
cp .env.example .env
npm run dev               # runs on http://localhost:5173
```

**Server environment variables**

| Variable | Purpose |
|---|---|
| `PORT` | Server port (default 5000) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Token signing secret and lifetime |
| `CLIENT_URL` | Frontend address (used for CORS and email links) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Email settings (Mailtrap) |
| `PAYSTACK_SECRET_KEY` | Paystack **test** secret key |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used by the admin seed script and as the low-stock alert address |
| `LOW_STOCK_CRON` | Schedule for the low-stock job (default hourly) |
| `USE_PUBLIC_DNS` | Optional: set to `true` if your network blocks MongoDB SRV lookups |

**Client environment variable:** `VITE_API_URL` (for example `http://localhost:5000/api`). Values in the client are public, so no secrets belong there.

## Known limitations and next steps

- **Payment provider:** the task specified Razorpay, but I couldn't open a Razorpay account from Nigeria, so I implemented the same flow (initialize, redirect, verify, signed webhook) with **Paystack**. Because the provider lives in a single service file, it could be swapped.
- Emails go to a Mailtrap test inbox. A production version would use a real email provider with a verified domain.
- The free hosting tier sleeps when idle, so the low-stock job only runs while the server is awake.
- Order status uses polling. WebSockets would give instant updates.
- Stock is checked at order time and reduced at payment time, so two customers could race for the last item. A production system would reserve stock or use database transactions.
- The JWT is kept in `localStorage`. An `httpOnly` cookie with CSRF protection would be safer against XSS.
- Possible additions: order cancellation and refunds, image uploads, delivery addresses, and automated tests.

## Author

**TAOFEEK OLAWALE FOLORUNSO**: Web Development & Design intern at Oasis Infobyte.
GitHub: [Moneybank10](https://github.com/Moneybank10) · LinkedIn: (https://www.linkedin.com/in/taofeek-folorunso-3aa98835b)