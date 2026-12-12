# HotelPro

Hotel management system: MongoDB + Express + React (Vite, Tailwind) + Node 16+.

## Run it

1. Have MongoDB running locally, or create a free MongoDB Atlas cluster and copy its connection string.
2. Copy `backend/.env.example` to `backend/.env`. Set `MONGO_URI` and a long random `JWT_SECRET`.
3. In this folder:

```
npm install
npm run setup
npm run seed
npm run dev
```

4. Open http://localhost:5173

## Demo logins (created by `npm run seed`)

| Role  | Email               | Password  |
|-------|---------------------|-----------|
| Admin | admin@hotelpro.com  | Admin@123 |
| Staff | staff@hotelpro.com  | Staff@123 |
| Guest | guest@hotelpro.com  | Guest@123 |

## One-server mode

`npm run build` then `npm start`. Express serves the built site and the API on http://localhost:5000.

## API (Postman)

All routes are under `/api`. Auth is an httpOnly cookie, or send `Authorization: Bearer <token>`.

- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- `GET /rooms?checkIn=&checkOut=&type=&capacity=&minPrice=&maxPrice=` (public), `GET /rooms/all` (staff/admin), `POST|PUT /rooms` (staff/admin), `DELETE /rooms/:id` (admin)
- `POST /bookings`, `GET /bookings/mine`, `GET /bookings` (staff/admin), `PATCH /bookings/:id/cancel`, `PATCH /bookings/:id/status` (staff/admin, body `{status}`)
- `POST /payments/booking/:bookingId/pay`, `POST /payments/:id/refund` (staff/admin), `GET /payments` (staff/admin)
- `GET /dashboard/stats` (staff/admin)
- `GET|POST|PATCH /users` (admin)
