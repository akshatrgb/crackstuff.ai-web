# crackstuff dashboard

Usage numbers for crackstuff.ai, behind the same Keycloak login. Deploys as its own Vercel project.

- Everyone sees their own numbers. Usernames in `DASHBOARD_ADMINS` also see all users.
- The app writes to the database; this project only reads. Resumes and transcripts are never stored.
- Database: Neon (free plan), created with `vercel integration add neon`. Tables are in `schema.sql`.
- Local: copy `.env.example` to `.env.local`, then `npm install && npm run dev` (port 54180).
- Deploy: `vercel deploy --prod` from this folder.
