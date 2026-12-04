alter table generations add column if not exists segments_total int default 1, add column if not exists seg_sec int, add column if not exists stage text default 'seg', add column if not exists seg_urls text[] default '{}';
alter table profiles add column if not exists license_key text unique;
