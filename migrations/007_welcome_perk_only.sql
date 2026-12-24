-- Keep the one-time welcome perk and remove the rebooking perk from saved copy.
update site_settings
set content = jsonb_set(
  jsonb_set(
    jsonb_set(
      content,
      '{stayBody}',
      to_jsonb('Join my client list for a free beard trim on your first cut — just mention it at your appointment — plus schedule updates and early access to product drops.'::text)
    ),
    '{stayPerks}',
    '[
      ["Welcome perk", "Free beard trim on your first cut when you join the list — just mention it at your appointment."],
      ["Schedule & holiday hour updates", "Changes to my hours or availability, sent straight to you."],
      ["Early access to future product drops", "Hear first when I release my own all-natural grooming products."]
    ]'::jsonb
  ),
  '{dropsNote}',
  to_jsonb('Joining also adds you to my client list for a welcome perk, schedule updates, and product drops.'::text)
),
updated_at = now()
where id = 1;
