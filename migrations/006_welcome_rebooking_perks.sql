-- Local databases may already have applied the earlier Stay Connected perk text.
update site_settings
set content = jsonb_set(
  jsonb_set(
    content,
    '{stayBody}',
    to_jsonb('Join my client list for a free beard trim on your first cut, a free beard lineup when you rebook within 3 weeks, schedule updates, and early access to product drops.'::text)
  ),
  '{stayPerks}',
  '[
    ["Welcome perk", "Free beard trim on your first cut when you join the list."],
    ["Rebooking perk", "Free beard lineup when you rebook within 3 weeks."],
    ["Schedule & holiday hour updates", "Changes to my hours or availability, sent straight to you."],
    ["Early access to future product drops", "Hear first when I release my own all-natural grooming products."]
  ]'::jsonb
),
updated_at = now()
where id = 1;
