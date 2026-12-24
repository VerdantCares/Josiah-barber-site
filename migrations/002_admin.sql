create table if not exists admin_auth (
  id integer primary key check (id = 1),
  password_hash text not null,
  session_secret text not null,
  session_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists site_settings (
  id integer primary key check (id = 1),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists media (
  id bigserial primary key,
  mime text not null,
  bytes bytea not null,
  created_at timestamptz not null default now()
);

create table if not exists reviews (
  id bigserial primary key,
  name text not null,
  stars integer not null default 5,
  when_label text not null,
  body text not null,
  source text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists gallery_photos (
  id bigserial primary key,
  media_id bigint,
  static_src text,
  alt text not null,
  caption text not null,
  sort_order integer not null default 0
);

create table if not exists site_flags (
  id integer primary key check (id = 1),
  reviews_customized boolean not null default false,
  gallery_customized boolean not null default false
);

insert into site_flags (id) values (1) on conflict (id) do nothing;
