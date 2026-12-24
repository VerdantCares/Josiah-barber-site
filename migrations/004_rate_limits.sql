create table if not exists rate_events (
  id bigserial primary key,
  bucket text not null,
  created_at timestamptz not null default now()
);

create index if not exists rate_events_bucket_created_idx
  on rate_events (bucket, created_at);
