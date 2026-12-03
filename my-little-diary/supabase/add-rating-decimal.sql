-- Run once if you already ran schema.sql: lets movie/book ratings have decimals (e.g. 4.5).
alter table media alter column rating type numeric(3,1);
