# Josiah Ortiz · Professional Barber

Personal barber website for Josiah Ortiz in Elyria, Ohio.

- Home, Book, Gallery, Reviews, and Drops
- Square Appointments booking
- Client list sign-ups stored in Postgres
- Phone admin at `/admin` for text, photos, reviews, and the client list. Sign-in uses the `ADMIN_PASSWORD` secret.

```bash
npm install
env -u DATABASE_URL npm run dev
```
