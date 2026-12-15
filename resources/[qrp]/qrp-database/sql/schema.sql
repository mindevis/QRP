-- Empty qRP schema. Import into an empty PostgreSQL database.

create table if not exists accounts (
  license text primary key,
  name text not null,
  fivem_id text,
  ui_bias double precision not null default 1,
  ui_width integer,
  ui_height integer,
  created_at timestamptz not null default now()
);

create table if not exists characters (
  id integer generated always as identity primary key,
  license text not null references accounts (license),
  name text not null,
  surname text not null,
  level integer not null default 1,
  cash integer not null default 0,
  bank integer not null default 0,
  look jsonb not null default '{}'::jsonb
);

create index if not exists characters_license_idx on characters (license);

create table if not exists server_items (
  item_id integer primary key
);

create table if not exists server_vehicles (
  model text primary key
);

create table if not exists issued_vehicles (
  id integer generated always as identity primary key,
  model text not null,
  body integer not null,
  extra integer not null,
  net_id integer not null default 0
);

create table if not exists item_catalog (
  item_id integer primary key,
  name text not null,
  type text not null default ''
);

create table if not exists server_settings (
  key text primary key,
  value text not null
);

create table if not exists server_hairs (
  kind text not null default 'hair',
  sex smallint not null,
  drawable integer not null,
  added boolean not null default false,
  enabled boolean not null default false,
  image text not null default '',
  name text not null default '',
  ai boolean not null default false,
  primary key (kind, sex, drawable)
);
