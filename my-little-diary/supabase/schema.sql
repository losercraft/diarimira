-- My Little Diary: run the whole file in Supabase > SQL Editor.
-- STEP 1: replace YOUR_EMAIL below with the email of your admin account (create it in Authentication > Users first).
create or replace function is_owner() returns boolean language sql stable as
$$ select coalesce(auth.jwt()->>'email','') = 'YOUR_EMAIL' $$;

create or replace function touch() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;

create table diary    (title text, entry_date date, mood text, content text, image_url text, images text[] default '{}');
create table wishlist (title text, price numeric, description text, priority text, category text, purchased boolean default false, image_url text);
create table places   (title text, location text, reason text, budget numeric, status text default 'Dreaming', maps_url text, image_url text);
create table memories (title text, memory_date date, caption text, category text, image_url text);
create table bucket   (title text, category text, target_date date, done boolean default false);
create table growth   (title text, kind text, month text, content text);
create table media    (title text, kind text, genre text, rating numeric(3,1), review text, status text, image_url text);
create table finance  (title text, kind text, amount numeric, tx_date date, category text);
create table savings  (title text, target numeric, saved numeric default 0);
create table letters  (title text, content text, open_date date);

do $$ declare t text; begin
 foreach t in array array['diary','wishlist','places','memories','bucket','growth','media','finance','savings','letters'] loop
  execute format('alter table %I add column id uuid primary key default gen_random_uuid(), add column published boolean default true, add column created_at timestamptz default now(), add column updated_at timestamptz default now()', t);
  execute format('alter table %I enable row level security', t);
  execute format('create policy "public read" on %I for select using (published or is_owner())', t);
  execute format('create policy "owner insert" on %I for insert with check (is_owner())', t);
  execute format('create policy "owner update" on %I for update using (is_owner()) with check (is_owner())', t);
  execute format('create policy "owner delete" on %I for delete using (is_owner())', t);
  execute format('create trigger touch before update on %I for each row execute function touch()', t);
 end loop; end $$;

-- Storage: public bucket for images; only owner may write.
insert into storage.buckets (id,name,public) values ('diary','diary',true) on conflict do nothing;
create policy "img read"   on storage.objects for select using (bucket_id='diary');
create policy "img insert" on storage.objects for insert with check (bucket_id='diary' and is_owner());
create policy "img update" on storage.objects for update using (bucket_id='diary' and is_owner());
create policy "img delete" on storage.objects for delete using (bucket_id='diary' and is_owner());
