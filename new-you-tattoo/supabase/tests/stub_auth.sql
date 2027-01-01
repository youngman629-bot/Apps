-- Minimal stand-in for Supabase's auth schema so the migration can be tested on plain Postgres.
do $$ begin create role anon; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated; exception when duplicate_object then null; end $$;
create schema auth; grant usage on schema auth to anon, authenticated;
create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as
$$ select coalesce(nullif(current_setting('request.uid', true), ''),
   nullif(current_setting('request.jwt.claims', true), '')::json->>'sub')::uuid $$;
-- Supabase grants API roles everything in public by default; the migration must undo that.
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;
