create table if not exists signups (
  id bigserial primary key,
  full_name text not null,
  email text not null,
  phone text not null,
  source text not null,
  created_at timestamptz not null default now()
);

create index if not exists signups_created_at_idx on signups (created_at desc);
create index if not exists signups_email_idx on signups (email);
