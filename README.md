# Book-Berry

Book-Berry is an online bookshop created out of a passion for reading and a desire to build a community where book lovers can explore and share their favourite reads.

## Live Link
[https://book-berry.vercel.app/](https://book-berry.vercel.app/)

## API
Served by the same Vercel project at [https://book-berry.vercel.app/api/books](https://book-berry.vercel.app/api/books)
(no separate server to wake up).

## Features

- **CRUD Operations**: Admins create, read, update, and delete books from the dashboard.
- **Roles**: `admin` accounts get the dashboard; regular `user` accounts can browse, use the cart and order, but cannot open the dashboard or change books.
- **Cart**: Add books from any card or details page; the navbar cart button shows the item count and opens a cart sidebar with checkout.
- **Firebase Authentication**: Secure user authentication using Firebase, allowing users to sign up, log in, and manage their accounts.
- **JWT (JSON Web Tokens)**: Secure authentication and authorization using JWT for protected routes and user sessions.
- **Responsive Design**: Enjoy a smooth experience on any device, from desktops to mobile phones.
- **User Reviews**: Share and read reviews from other book lovers.
- **Contact Us**: Users can reach out to us with their queries, suggestions, or feedback through a dedicated contact form.
- **Community Forum**: Engage with other readers in discussions and book clubs.
  
## Technologies Used

- **HTML**
- **CSS**
- **Tailwind CSS**
- **JWT (JSON Web Tokens)**
- **React JS**
- **Node JS**
- **Express JS**
- **MongoDB**
- **Firebase**


## Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

- Node.js and npm installed
- Firebase account and project setup

### Project structure

```
book-berry/
├── src/            React frontend (Vite) — pages, components, src/api/ (API client + auth)
├── public/
├── api/index.js    Vercel serverless function that serves server/ at /api
├── server/         Express + MongoDB REST API (separate package.json for local runs)
│   ├── index.js        local entry point (connects to MongoDB, then listens)
│   ├── src/            app, config, db, middleware/, routes/, serverless.js
│   ├── scripts/        seed.js (sample books), memory-db.js (throwaway local DB)
│   └── data/books.json
├── .env.example    frontend variables (VITE_*)
└── vercel.json     /api rewrite, SPA rewrites and cache headers on Vercel
```

### Installation

1. Clone the repo and install both packages
   ```sh
   git clone git@github.com:tonmoy-devtech/book-berry.git
   cd book-berry
   npm install
   npm run server:install
   ```
2. Create the env files from the examples and fill them in
   ```sh
   cp .env.example .env
   cp server/.env.example server/.env
   ```
   `FIREBASE_PROJECT_ID` in `server/.env` must match `VITE_PROJECT_ID` in `.env`.
3. (Optional) No MongoDB yet? Run a throwaway local one and point `MONGODB_URI` at it
   ```sh
   npm --prefix server run db:memory     # prints mongodb://127.0.0.1:27018/
   ```
4. Seed the sample books from `server/data/books.json` (adds only titles not already in the
   database, so re-run it after adding books to that file; existing books are left untouched)
   ```sh
   npm run server:seed
   ```
5. Run the site and the API with one command
   ```sh
   npm run dev           # http://localhost:5173, API at http://localhost:5173/api
   ```
   If `MONGODB_URI` points at a local MongoDB that isn't running (like the default
   `mongodb://127.0.0.1:27018/`), `npm run dev` starts a throwaway in-memory one and fills it
   with the sample books. Put your Atlas connection string there to use the real data.
   (`npm run server:dev` still runs the API alone on port 5000.)

### API

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/books` (list, no descriptions; `?full=true` for everything), `/books/:id` | public |
| POST | `/books` | API token, **admin** |
| PATCH / DELETE | `/books/:id` | API token, **admin** |
| POST | `/books/:id/purchase` `{ quantity }` | API token — takes copies out of stock and records an order (no payment) |
| POST | `/orders/checkout` `{ items: [{ bookId, quantity }] }` | API token — cart checkout; all lines or none (no payment) |
| PUT | `/user/:email` | Firebase ID token — saves the user and returns `{ role, token }` |
| GET | `/user/:email` | API token (own email only) |
| GET | `/health` | public — reports database status |

On Vercel every path is prefixed with `/api` (e.g. `/api/books`).

#### Admins

The API token carries the account's role. An account is an **admin** when its email is in
`ADMIN_EMAILS` (default `tonmoy@gmail.com,admin@gmail.com`) or its `role` field in
`userCollection` is `"admin"`; everyone else is a **user**. Create an admin by signing up on
the site with one of those emails (Firebase requires a password of at least 6 characters).

Every book response includes a derived stock object, e.g.
`"stock": { "quantity": 3, "status": "low_stock", "lowStockThreshold": 5, "maxPerOrder": 3 }`
(`status` is `in_stock`, `low_stock` or `out_of_stock`). Only `stock.quantity` is stored.
Books created before stock existed show as out of stock until you run, once per database:

```sh
npm --prefix server run migrate:stock        # default 10 copies; seed titles get their seed quantity
```

The sample book covers are served by the frontend from `public/covers/`. A database seeded
before that still points them at i.ibb.co (slow/unreliable); repoint them once with:

```sh
npm --prefix server run migrate:covers
```

### Deployment

Everything — the site and the API — is one Vercel project (root = repository root). The API
runs as a serverless function (`api/index.js`) on the same domain, so there is no Render-style
server that sleeps and takes ~50 s to wake up.

Set these in Vercel > Project > Settings > Environment Variables:

- `MONGODB_URI`, `JWT_SECRET_TOKEN`, `FIREBASE_PROJECT_ID` (and optionally `DB_NAME`, `ADMIN_EMAILS`)
- the Firebase `VITE_*` variables from `.env.example`
- `VITE_API_BASE_URL`: leave it **unset** (or set it to `/api`). If it still points at the old
  Render URL, the site keeps using Render.

In MongoDB Atlas > Network Access, allow `0.0.0.0/0` (Vercel functions have no fixed IP).
For the fastest responses, set the function region (Vercel > Settings > Functions) close to
your Atlas cluster's region.
