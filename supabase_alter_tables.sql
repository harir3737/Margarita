
-- Add user_id to Incomes
alter table public.incomes add column if not exists user_id uuid references auth.users(id) on delete cascade;

-- Add user_id to Expenses
alter table public.expenses add column if not exists user_id uuid references auth.users(id) on delete cascade;

-- Add user_id to Tasks
alter table public.tasks add column if not exists user_id uuid references auth.users(id) on delete cascade;

-- Optional: Enable RLS and add basic policies if you want true separation at DB level
-- For now, application-level filtering will be implemented as requested.
