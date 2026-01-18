-- Drop potential existing policies to ensure a clean slate
drop policy if exists "Enable all access for now" on public.tasks;
drop policy if exists "Enable access for all users" on public.tasks;

-- Ensure RLS is enabled
alter table public.tasks enable row level security;

-- Create a comprehensive policy allowing ALL operations (SELECT, INSERT, UPDATE, DELETE)
-- for ALL roles (anon, authenticated)
create policy "Enable all access for now"
on public.tasks
for all
to public
using (true)
with check (true);

-- Verify the table exists and permissions
comment on table public.tasks is 'Tasks table with public access enabled';
