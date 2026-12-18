# Christmas Memories – Reflection Photo Website

A simplified Next.js + Supabase website. Visitors upload one reflection photo; each photo appears as an ornament on the Christmas tree. The dashboard at `/admin/dashboard` lists photos and lets the operator delete them.

## Features
- Photo-only reflection submission (JPG, PNG, WebP; maximum 5 MB).
- No sender/recipient fields, anonymous option, written message, or submission type.
- Photos appear immediately; there is no pending/approved/rejected workflow.
- No admin password or login page.
- Dashboard supports individual photo deletion.

## Setup
1. Keep your existing `.env.local` file in the project root. It needs:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY` (server-side only; never prefix this with `NEXT_PUBLIC_`)
2. Run `supabase-setup.sql` in the Supabase SQL Editor.
3. Install dependencies if needed:
   ```bash
   npm install
   ```
4. Start the app:
   ```bash
   npm run dev
   ```

Open `http://localhost:3000`. The photo dashboard is at `http://localhost:3000/admin/dashboard`.

## Important security note
The dashboard intentionally has no password, as requested. Therefore anyone who knows or discovers the dashboard URL can view and delete submissions. The delete API is also not protected by admin authentication. Keep the dashboard URL private if deletion access should be limited.

The `SUPABASE_SECRET_KEY` is used only by server-side API routes. Never expose it in browser code or commit it to a public repository.
