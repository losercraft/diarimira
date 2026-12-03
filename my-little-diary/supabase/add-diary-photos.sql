-- Run once if you already ran schema.sql before: adds multi-photo support to diary.
alter table diary add column if not exists images text[] default '{}';
