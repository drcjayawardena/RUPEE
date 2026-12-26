-- Run once in a dedicated RUPEE Supabase project. No secrets in this repository.
create table public.rupee_books (
 owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 revision integer not null default 1 check (revision>0),
 book jsonb not null check (jsonb_typeof(book)='object')
);
alter table public.rupee_books enable row level security;
revoke all on public.rupee_books from public, anon, authenticated;
grant select, insert (book), update (book, revision) on public.rupee_books to authenticated;
create policy own_book on public.rupee_books for all to authenticated
 using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
