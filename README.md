# Bill Splitter

A simple bill splitter built with Next.js. Enter a bill, pick a tip, choose how
many people, and see what everyone owes. Log in with email and password to save
splits and view your history (stored in Supabase).

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create a Supabase project** at [supabase.com](https://supabase.com).

3. **Create the database table.** In the Supabase dashboard, open
   **SQL Editor → New query**, paste the contents of
   [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.

4. **Turn off email confirmation.** In the dashboard, go to
   **Authentication → Sign In / Providers → Email** and turn off
   **Confirm email**, then save.

5. **Add your keys.** Copy `.env.example` to `.env.local` and fill in your
   project URL and publishable (or anon) key from **Project Settings → API**.

   ```bash
   cp .env.example .env.local
   ```

6. **Run the app**

   ```bash
   npm run dev
   ```

   Then open [http://localhost:3000](http://localhost:3000).

## Pages

- `/` — the bill splitter, with a **Save** button (requires login)
- `/login` — log in or create an account with email and password
- `/history` — your saved splits, newest first (requires login)
