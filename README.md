# Campus Lost & Found

A clean, local-first MERN stack web application built for a college hackathon. Students can report lost or found items across campus, search and filter the live noticeboard, upload optional photos, and submit claim messages directly to item posters. Admins have a dedicated dashboard for viewing stats, users, and moderating posts.

## Tech Stack

- **Frontend:** React (Vite), React Router, Axios, Lucide Icons, custom CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose (`mongodb://127.0.0.1:27017/lostfound`)
- **Authentication:** JWT (`jsonwebtoken`) + `bcryptjs`
- **Image Uploads:** Multer (stored locally in `server/uploads`)

## Project Structure

```text
campus-lost-and-found/
├── .env.example
├── README.md
├── server/
│   ├── controllers/        # Route handlers (auth, items, claims, admin)
│   ├── middleware/         # JWT auth guard & Multer upload config
│   ├── models/             # Mongoose schemas (User, Item, Claim)
│   ├── routes/             # Express REST routers
│   ├── uploads/            # Local folder for uploaded item photos
│   ├── .env.example
│   ├── seed.js             # Populates 1 admin, 2 students, 8 sample items
│   └── server.js           # Express + MongoDB entry point
└── client/
    ├── src/
    │   ├── api/            # Axios client & shared constants
    │   ├── components/     # Navbar, ItemCard, ProtectedRoute, badges
    │   ├── context/        # AuthContext (JWT + localStorage session)
    │   └── pages/          # Home, Login, Register, PostItem, ItemDetail, MyPosts, Admin
    └── vite.config.js      # Proxies /api and /uploads to localhost:5000
```

## Local Setup Steps

### 1. Start Local MongoDB

Ensure MongoDB Community Server is running locally on `127.0.0.1:27017`.

- On Windows, verify the **MongoDB Server** service is running (`services.msc` or `Get-Service MongoDB`), or start `mongod` in a terminal.

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` (a local `server/.env` is already included):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/lostfound
JWT_SECRET=change_this_to_a_long_random_secret_for_local_dev
CLIENT_URL=http://localhost:5173
```

### 3. Install Backend Dependencies & Seed the Database

```bash
cd server
npm install
npm run seed
```

The seed script resets and inserts:
- **Admin user:** `admin@campus.edu` / `password123`
- **Sample students:** `aarav@campus.edu` / `password123` and `maya@campus.edu` / `password123`
- **8 sample lost & found items** across campus locations + sample claims

### 4. Start the Backend Server

```bash
cd server
npm run dev
```

The API will listen on `http://localhost:5000`.

### 5. Install Frontend Dependencies & Start the Client

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## REST API Reference

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register student or admin account |
| POST | `/api/auth/login` | Public | Log in and receive JWT |
| GET | `/api/auth/me` | Protected | Fetch current logged-in user |
| GET | `/api/items` | Public | Browse items (`search`, `type`, `category`, `status`) |
| GET | `/api/items/mine` | Protected | Fetch current user's posts and received claims |
| POST | `/api/items` | Protected | Create item (`multipart/form-data` with optional `image`) |
| GET | `/api/items/:id` | Public | View single item details |
| PUT | `/api/items/:id` | Owner | Edit item fields or mark `Open`/`Resolved` |
| DELETE | `/api/items/:id` | Owner / Admin | Delete item and associated claims |
| POST | `/api/items/:id/claims` | Protected | Submit a claim/contact message |
| GET | `/api/items/:id/claims` | Owner / Admin / Claimer | View claims for an item |
| GET | `/api/admin/stats` | Admin | View total lost, found, resolved, users, claims |
| GET | `/api/admin/users` | Admin | View all registered users and post counts |
