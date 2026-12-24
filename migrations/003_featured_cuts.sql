-- If the gallery was already edited in /admin, put the four new cuts at the top.
-- Sites still on the default gallery pick these up from DEFAULT_GALLERY instead.
update gallery_photos
set sort_order = sort_order + 4
where exists (
  select 1 from site_flags where id = 1 and gallery_customized
)
and not exists (
  select 1 from gallery_photos where static_src = '/taper.jpg'
);

insert into gallery_photos (static_src, alt, caption, sort_order)
select v.static_src, v.alt, v.caption, v.sort_order
from (
  values
    ('/taper.jpg', 'Taper cut by Josiah Ortiz', 'Taper', 0),
    ('/mid-fade.jpg', 'Mid fade cut by Josiah Ortiz', 'Mid Fade', 1),
    ('/low-fade.jpg', 'Low fade cut by Josiah Ortiz', 'Low Fade', 2),
    ('/low-taper.jpg', 'Low taper cut by Josiah Ortiz', 'Low Taper', 3)
) as v(static_src, alt, caption, sort_order)
where exists (
  select 1 from site_flags where id = 1 and gallery_customized
)
and not exists (
  select 1 from gallery_photos existing where existing.static_src = v.static_src
);
