create table if not exists public.pb_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.pb_tokens (
  token text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.pb_inbox (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  consumed boolean not null default false
);
alter table public.pb_state enable row level security;
alter table public.pb_tokens enable row level security;
alter table public.pb_inbox enable row level security;
grant select, insert, update, delete on public.pb_state, public.pb_tokens, public.pb_inbox to authenticated;
drop policy if exists own_state on public.pb_state;
create policy own_state on public.pb_state for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists own_tokens on public.pb_tokens;
create policy own_tokens on public.pb_tokens for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists own_inbox on public.pb_inbox;
create policy own_inbox on public.pb_inbox for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.pb_state, public.pb_tokens, public.pb_inbox to service_role;
create or replace function public.pb_single_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from auth.users) then
    raise exception 'Cadastros fechados neste Sistema.';
  end if;
  return new;
end $$;
revoke execute on function public.pb_single_user() from public, anon, authenticated;
drop trigger if exists pb_single_user on auth.users;
create trigger pb_single_user before insert on auth.users for each row execute function public.pb_single_user();
