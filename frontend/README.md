# ScoopVerse frontend

React + Vite + Framer Motion. Run it:

    npm install
    npm run dev

## What is in it

| Route | Page |
|---|---|
| `/` | Home (animated hero, GIFs, scroll reveals) |
| `/menu` | Flavours with search, filters, stock badges |
| `/scooplab` | Custom creator: live animated scoop stack, rule-based suggestions, save recipe |
| `/mysteryscoop` | Quiz, points, ratings and reviews, leaderboard |
| `/cart` | Cart and checkout (creates an order, reduces stock) |
| `/login` | Customer / admin login and registration |
| `/my-recipes`, `/my-orders` | Customer pages (login required) |
| `/admin`, `/admin/inventory`, `/admin/analytics` | Admin only: flavour CRUD, stock/waste, sales charts, demand forecast |

Demo accounts: `admin@scoopverse.com / admin123` and `customer@scoopverse.com / customer123`.
(The admin option on the register form exists for the demo; remove it before going live.)

## Connecting your backend

All data goes through `src/services/store.js`, which currently saves to the
browser's localStorage. Replace each function's body with a `fetch()` to your
Express routes (the endpoints are listed at the top of that file). Passwords
must be hashed with bcrypt on the server. No page needs to change.

## Motion and imagery notes

- Product pictures are generated in `src/services/store.js` (`flavourImage`): one landscape illustration per flavour, so they always match the name and never break. Replace any `image` with a photo URL if you prefer.
- Home hero (`components/HeroArt.jsx`): cycles through ice creams, follows the mouse (parallax), spinning stamp. Edit the `builds` list to change them.
- `FlavourMarquee`, `Wave`, `MenuCard` (tilt + fly to cart), `FlyToCart`, and a scroll progress bar in `App.jsx`.
- All motion respects the visitor's "reduce motion" setting.

## Connecting to the MySQL backend

The app runs in two modes with the same screens:

| Mode | How | Data lives in |
|---|---|---|
| Demo (default) | nothing to configure | your browser's localStorage |
| Backend | create `.env` with `VITE_API_URL=http://localhost:5000/api`, then restart `npm run dev` | MySQL, through the Express API in `../backend` |

In backend mode prices and stock are decided by the server, logins use JWT tokens, and the
"Shop admin" option on the register form is hidden (admins are created in the database).
Restart `npm run dev` whenever you change `.env`.

## Payment page

`/payment` is reached from the cart. Customers pay by UPI, card or cash on delivery. It validates the details (card number check, expiry, CVV, UPI ID), shows a processing step, then places the order and shows a receipt. It is a demo: no real money moves. Test cards: `4242 4242 4242 4242` succeeds, `4000 0000 0000 0002` is declined. To go live, replace the simulated block in `src/pages/Payment.jsx` (marked with a comment) with your gateway.
