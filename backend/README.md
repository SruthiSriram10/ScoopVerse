# ScoopVerse backend

Express + MySQL API for the ScoopVerse frontend. Passwords are hashed with bcrypt, logins use JWT,
prices are always calculated on the server, and stock is changed inside database transactions.

## Run it

1. Install **MySQL 8** (or MariaDB 10.5+) and make sure it is running.
2. In this folder:
   ```bash
   npm install
   cp .env.example .env        # then put your MySQL password and a long random JWT_SECRET in it
   npm run db:setup            # creates the database, tables and demo data
   npm run dev                 # API on http://localhost:5000
   ```
3. In the frontend folder add `.env` containing `VITE_API_URL=http://localhost:5000/api` and run `npm run dev`.

Demo logins: `admin@scoopverse.com / admin123` and `customer@scoopverse.com / customer123`.
**Change or delete the demo accounts before going live.**

`npm run db:reset` drops the database and rebuilds it. `npm test` runs 13 end-to-end API tests against a
separate `scoopverse_test` database, so your real data is never touched.

## Database (`database/schema.sql`)

`users` · `flavours` · `lab_flavours` · `toppings` (toppings and sauces) · `containers` · `recipes` · `recipe_items` ·
`orders` · `order_items` · `mystery_challenges` · `ratings` · `inventory_logs`

- `order_items` keeps the name and price at the time of purchase, so editing or deleting a flavour never changes old orders.
- Deleting a flavour keeps its past orders (`flavour_id` becomes NULL) and removes its stock history.

## API

Send `Authorization: Bearer <token>` for anything marked login or admin. Errors are always `{ "error": "message" }`.

| Method & path | Who | What |
|---|---|---|
| POST `/api/auth/register` | public | `{name,email,password}` returns `{user,token}`. Always a customer unless `ALLOW_ADMIN_SIGNUP=true` |
| POST `/api/auth/login` | public | `{email,password}` returns `{user,token}` |
| GET `/api/auth/me` | login | current user |
| GET `/api/flavours`, `/api/flavours/:id` | public | menu |
| POST / PUT / DELETE `/api/flavours[/:id]` | admin | add, edit, remove |
| GET `/api/lab/menu` | public | ScoopLab flavours, toppings, sauces, containers with prices |
| GET / POST `/api/recipes`, DELETE `/api/recipes/:id` | login | your saved scoops (`{name,flavours,toppings,sauces,container}`) |
| GET `/api/orders` | login | your orders |
| POST `/api/orders` | login | `{items:[{flavourId,quantity} or {build,quantity}], payment:{method:"upi"\|"card"\|"cod"}}`. Prices come from the DB, stock is locked and checked. UPI and card orders are saved as `paid` with a reference; cash orders as `pending` |
| GET `/api/orders/all` | admin | every order |
| PATCH `/api/orders/:id/status` | admin | `Preparing / Ready / Delivered / Cancelled`. Cancelling restocks and marks a paid order `refunded`; delivering a cash order marks it `paid` |
| GET `/api/inventory` | admin | stock log |
| POST `/api/inventory/restock`, `/waste` | admin | `{flavourId,quantity}` |
| GET `/api/mystery` | public | MysteryScoop challenges |
| POST `/api/mystery/answer` | public / login | `{name,answer}`. The server checks it and gives +10 points when logged in |
| GET `/api/ratings`, POST `/api/ratings` | public / login | reviews (+5 points for posting) |
| GET `/api/leaderboard` | public | top 10 customers by points |
| GET `/api/analytics` | admin | totals, 14-day sales, best sellers, 7-day demand forecast |
| GET `/api/health` | public | checks the database connection |

## Payments

The shop's payment page is a **demo**: it checks the card or UPI details in the browser, waits a moment and then
places the order. Card numbers, CVVs and UPI ids are never sent to the server or stored (only the method, a
`pending / paid / refunded` status and a reference are saved).

To take real money, add a gateway such as Razorpay or Stripe. The browser pays through the gateway, and
`POST /api/orders` must then verify the gateway's signed confirmation before saving the order as `paid`.
Until that is done, anyone calling the API directly could claim an order is paid.

If you created the database before payments existed, run `npm run db:setup` again. It adds the new columns
and keeps your data.

## Before you deploy

- Use a long random `JWT_SECRET` (the server refuses to start in production with the default).
- Keep `ALLOW_ADMIN_SIGNUP=false`, and set `CLIENT_ORIGIN` to your real site address.
- Run behind HTTPS, and use a MySQL user that only has rights on the `scoopverse` database instead of `root`.
- Rate limits are built in (login attempts and general requests). MysteryScoop points are checked by the server but can still be farmed by a script, so add a daily cap if the leaderboard has prizes.
- The demo flavours store their images in the database as data URIs. For a real shop, upload images to a file store and save URLs.
