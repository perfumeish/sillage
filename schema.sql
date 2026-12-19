create table public.notes (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null default auth.uid() references auth.users on delete cascade,
 name text not null check(length(trim(name)) between 1 and 60),
 brand text not null check(length(trim(brand)) between 1 and 50),
 family text not null check(family in ('Woody','Floral','Citrus','Musk','Amber')),
 rating smallint not null check(rating between 1 and 5),
 body text not null check(length(trim(body)) between 1 and 1000),
 created_at timestamptz not null default now()
);
alter table public.notes enable row level security;
grant select,insert,update,delete on public.notes to authenticated;
create policy own_notes on public.notes for all to authenticated
 using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
