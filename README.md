# Book-Berry

Book-Berry is an online bookshop created out of a passion for reading and a desire to build a community where book lovers can explore and share their favourite reads.

## Live Link
[https://book-berry.vercel.app/](https://book-berry.vercel.app/)

## Server Link
[https://book-berry-server.onrender.com/](https://book-berry-server.onrender.com/)

## Features

- **CRUD Operations**: Seamlessly create, read, update, and delete books from the collection.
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
├── server/         Express + MongoDB REST API (separate package.json)
│   ├── index.js        entry point (connects to MongoDB, then listens)
│   ├── src/            app, config, db, middleware/, routes/
│   ├── scripts/        seed.js (sample books), memory-db.js (throwaway local DB)
│   └── data/books.json
├── .env.example    frontend variables (VITE_*)
├── vercel.json     SPA rewrites for the frontend on Vercel
└── render.yaml     Render blueprint for the API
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
5. Run the API and the frontend (two terminals)
   ```sh
   npm run server:dev    # http://localhost:5000
   npm run dev           # http://localhost:5173
   ```

### API

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/books` (list, no descriptions; `?full=true` for everything), `/books/:id` | public |
| POST | `/books` | API token |
| PATCH / DELETE | `/books/:id` | API token |
| POST | `/books/:id/purchase` `{ quantity }` | API token — takes copies out of stock and records an order (no payment) |
| PUT | `/user/:email` | Firebase ID token — saves the user and returns the API token |
| GET | `/user/:email` | API token (own email only) |
| GET | `/health` | public — reports database status |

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

- **Frontend** — Vercel, project root = repository root. Set the `VITE_*` variables from `.env.example`, with `VITE_API_BASE_URL` = the API URL.
- **API** — a long-running Node server (persistent MongoDB connection), so host it on Render (see `render.yaml`, root directory `server`) or a similar Node host, not on Vercel. Set `MONGODB_URI`, `JWT_SECRET_TOKEN`, `FIREBASE_PROJECT_ID` and `CORS_ORIGINS` there.
