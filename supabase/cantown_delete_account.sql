-- Cantown: lets a signed-in learner delete their own account (and, through the links, all their saved progress)
-- Paste into Supabase > SQL Editor > New query, then click Run. Run it once.
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
