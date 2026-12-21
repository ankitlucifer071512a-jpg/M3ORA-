-- Run once in Supabase Dashboard > SQL Editor.
create table if not exists public.m3ora_reviews (
  id bigint generated always as identity primary key,
  rating smallint not null check (rating between 1 and 5),
  name text not null default 'M3ORA Client' check (char_length(name) between 1 and 80),
  project text not null default '' check (char_length(project) <= 100),
  feedback text not null default '' check (char_length(feedback) <= 1000),
  public_approval boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.m3ora_reviews enable row level security;
grant select, insert on public.m3ora_reviews to anon;
grant usage, select on sequence public.m3ora_reviews_id_seq to anon;

drop policy if exists "Anyone can read publicly approved M3ORA reviews" on public.m3ora_reviews;
create policy "Anyone can read publicly approved M3ORA reviews"
  on public.m3ora_reviews for select to anon
  using (public_approval = true);

drop policy if exists "Clients can submit approved M3ORA reviews" on public.m3ora_reviews;
create policy "Clients can submit approved M3ORA reviews"
  on public.m3ora_reviews for insert to anon
  with check (public_approval = true);
