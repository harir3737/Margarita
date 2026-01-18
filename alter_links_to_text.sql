-- Alter links column to be text instead of text array
-- We use array_to_string to convert any existing data, though likely empty
alter table public.tasks 
alter column links type text using array_to_string(links, ',');

comment on column public.tasks.links is 'Links related to the task stored as text';
