-- Run this script once in your Supabase Dashboard -> SQL Editor

-- 1. Gallery metadata table
create table if not exists public.gallery_items (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    type text not null check (type in ('photo', 'video')),
    file_url text not null,
    storage_path text not null,
    created_at timestamptz not null default now()
);

alter table public.gallery_items enable row level security;

grant select on public.gallery_items to anon, authenticated;
grant insert, delete on public.gallery_items to authenticated;

drop policy if exists "Public read gallery items" on public.gallery_items;
create policy "Public read gallery items"
    on public.gallery_items
    for select
    to public
    using (true);

drop policy if exists "Authenticated insert gallery items" on public.gallery_items;
create policy "Authenticated insert gallery items"
    on public.gallery_items
    for insert
    to authenticated
    with check (true);

drop policy if exists "Authenticated delete gallery items" on public.gallery_items;
create policy "Authenticated delete gallery items"
    on public.gallery_items
    for delete
    to authenticated
    using (true);

-- 2. Public Storage bucket for uploaded photos & videos (50 MB max per file)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'gallery-media',
    'gallery-media',
    true,
    52428800,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read gallery media" on storage.objects;
create policy "Public read gallery media"
    on storage.objects
    for select
    to public
    using (bucket_id = 'gallery-media');

drop policy if exists "Authenticated upload gallery media" on storage.objects;
create policy "Authenticated upload gallery media"
    on storage.objects
    for insert
    to authenticated
    with check (bucket_id = 'gallery-media');

drop policy if exists "Authenticated delete gallery media" on storage.objects;
create policy "Authenticated delete gallery media"
    on storage.objects
    for delete
    to authenticated
    using (bucket_id = 'gallery-media');
