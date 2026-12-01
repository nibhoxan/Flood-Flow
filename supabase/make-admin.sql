-- =============================================================================
-- Make the first admin (run once).
-- 1. Sign up on the Flood Flow website with the email you want to use as admin.
-- 2. In Supabase > SQL Editor, replace the email below with yours and click Run.
-- 3. Log out and log in again on the website: you'll land on the Admin Dashboard.
-- After that, admins can promote other people from Admin > Users.
-- =============================================================================
update public.profiles
set role = 'admin'
where email = 'your-email@example.com';
