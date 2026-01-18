-- Add new columns to tasks table
alter table public.tasks 
add column if not exists start_date date,
add column if not exists links text[];

-- Verify
comment on column public.tasks.start_date is 'Task start date';
comment on column public.tasks.links is 'Array of reference links';
