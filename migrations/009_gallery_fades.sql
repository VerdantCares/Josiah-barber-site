-- If the gallery was already edited in /admin, append the four new cuts.
-- Sites still on the default gallery pick these up from DEFAULT_GALLERY instead.
insert into gallery_photos (static_src, alt, caption, sort_order)
select
  v.static_src,
  v.alt,
  v.caption,
  coalesce((select max(sort_order) from gallery_photos), -1) + v.ord
from (
  values
    ('/fade-design.jpg', 'Mid fade with a simple hair design cut by Josiah Ortiz', 'Mid Fade with Simple Design', 1),
    ('/hard-part-fade.jpg', 'Mid fade with a hard part cut by Josiah Ortiz', 'Mid Fade with Hard Part', 2),
    ('/skin-fade.jpg', 'Clean mid fade cut by Josiah Ortiz', 'Clean Mid Fade', 3),
    ('/high-fade-lineup.jpg', 'High fade with a lineup cut by Josiah Ortiz', 'High Fade', 4)
) as v(static_src, alt, caption, ord)
where exists (
  select 1 from site_flags where id = 1 and gallery_customized
)
and not exists (
  select 1 from gallery_photos existing where existing.static_src = v.static_src
);
