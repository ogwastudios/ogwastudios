-- One row per visitor, page and day. Only the server (service role) can read or write it.
create table if not exists public.site_visits (
  day date not null,
  path text not null,
  visitor text not null,
  primary key (day, path, visitor)
);
alter table public.site_visits enable row level security;

create or replace view public.site_visits_daily with (security_invoker = true) as
  select day, count(distinct visitor)::int as visitors, count(*)::int as views
  from public.site_visits group by day;

create or replace view public.site_pages_30d with (security_invoker = true) as
  select path, count(*)::int as views
  from public.site_visits where day > current_date - 30 group by path;

revoke all on public.site_visits, public.site_visits_daily, public.site_pages_30d from anon, authenticated;
grant select, insert on public.site_visits to service_role;
grant select on public.site_visits_daily, public.site_pages_30d to service_role;
