-- Switch the hero photo back to Josiah's black-suit studio portrait, unless a
-- custom photo was uploaded in /admin.
update site_settings
set content = jsonb_set(
  jsonb_set(content, '{heroPhotoSrc}', to_jsonb('/josiah-black-suit-studio.jpg'::text)),
  '{heroPhotoAlt}',
  to_jsonb('Josiah Ortiz seated on a stool in a studio, wearing a black suit and white shirt'::text)
),
updated_at = now()
where id = 1
  and coalesce(content->>'heroPhotoSrc', '') in ('', '/josiah-natural-crop.jpg');
