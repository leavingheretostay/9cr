begin;
alter table public.footer_signatures add column if not exists user_id uuid references auth.users(id);
alter table public.footer_signatures alter column user_id set default auth.uid();
do $$ begin
 if exists (select 1 from public.footer_signatures where user_id is not null group by user_id having count(*) > 1) then
  raise exception 'Duplicate authenticated signatures exist; review before enabling uniqueness';
 end if;
end $$;
create unique index if not exists footer_signatures_one_per_user on public.footer_signatures(user_id) where user_id is not null;
alter table public.footer_signatures enable row level security;
do $$ declare p record; begin
 for p in select policyname from pg_policies where schemaname='public' and tablename='footer_signatures' and cmd in ('INSERT','DELETE','ALL') loop
  execute format('drop policy %I on public.footer_signatures',p.policyname);
 end loop;
end $$;
revoke delete on public.footer_signatures from public, anon, authenticated;
revoke insert on public.footer_signatures from public, anon;
grant select on public.footer_signatures to anon, authenticated;
grant insert on public.footer_signatures to authenticated;
drop policy if exists footer_signatures_public_read on public.footer_signatures;
create policy footer_signatures_public_read on public.footer_signatures for select to anon, authenticated using (true);
create policy footer_signatures_authenticated_insert on public.footer_signatures for insert to authenticated with check (
 auth.uid() is not null and user_id = auth.uid()
 and length(btrim(name)) between 1 and 36
 and (message is null or length(message) <= 40)
 and signature_data like 'data:image/png;base64,%'
 and length(signature_data) between 120 and 500000
);
commit;