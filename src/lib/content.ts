import { sql } from "@/lib/db";
import {
  DEFAULT_CONTENT,
  DEFAULT_GALLERY,
  DEFAULT_PUBLIC_SITE,
  DEFAULT_REVIEWS,
  type GalleryItem,
  type PublicSite,
  type ReviewItem,
  type SiteContent,
} from "@/lib/defaults";

type SettingsRow = { content: SiteContent | string };
type FlagRow = { reviews_customized: boolean; gallery_customized: boolean };
type ReviewRow = {
  id: number;
  name: string;
  stars: number;
  when_label: string;
  body: string;
  source: string;
};
type GalleryRow = {
  id: number;
  media_id: number | null;
  static_src: string | null;
  alt: string;
  caption: string;
};

function parseContent(raw: SiteContent | string): SiteContent {
  const value = typeof raw === "string" ? (JSON.parse(raw) as Partial<SiteContent>) : raw;
  return {
    ...DEFAULT_CONTENT,
    ...value,
    hours: Array.isArray(value.hours) && value.hours.length === 7 ? value.hours : DEFAULT_CONTENT.hours,
    stayPerks:
      Array.isArray(value.stayPerks) && value.stayPerks.length === 3 ? value.stayPerks : DEFAULT_CONTENT.stayPerks,
    heroPhotoSrc: value.heroPhotoSrc || DEFAULT_CONTENT.heroPhotoSrc,
    squareUrl: value.squareUrl || DEFAULT_CONTENT.squareUrl,
  };
}

async function flags(): Promise<FlagRow> {
  const rows = await sql<FlagRow>("select reviews_customized, gallery_customized from site_flags where id = 1");
  return rows[0] ?? { reviews_customized: false, gallery_customized: false };
}

export async function loadReviews(): Promise<ReviewItem[]> {
  const state = await flags();
  if (!state.reviews_customized) return DEFAULT_REVIEWS;
  const rows = await sql<ReviewRow>(
    "select id, name, stars, when_label, body, source from reviews order by sort_order asc, id asc",
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    stars: row.stars,
    when: row.when_label,
    text: row.body,
    source: row.source,
  }));
}

export async function loadGallery(): Promise<{ gallery: GalleryItem[]; customized: boolean }> {
  const state = await flags();
  if (!state.gallery_customized) return { gallery: DEFAULT_GALLERY, customized: false };
  const rows = await sql<GalleryRow>(
    "select id, media_id, static_src, alt, caption from gallery_photos order by sort_order asc, id asc",
  );
  return {
    customized: true,
    gallery: rows.map((row) => ({
      id: row.id,
      src: row.static_src || (row.media_id ? `/api/media/${row.media_id}` : "/josiah-1.jpg"),
      alt: row.alt,
      caption: row.caption,
    })),
  };
}

export async function loadPublicSite(): Promise<PublicSite> {
  try {
    const settings = await sql<SettingsRow>("select content from site_settings where id = 1");
    const content = settings[0] ? parseContent(settings[0].content) : DEFAULT_CONTENT;
    const reviews = await loadReviews();
    const gallery = await loadGallery();
    return {
      content,
      reviews,
      gallery: gallery.gallery,
      galleryCustomized: gallery.customized,
    };
  } catch {
    return DEFAULT_PUBLIC_SITE;
  }
}

export async function saveContent(content: SiteContent): Promise<void> {
  await sql(
    `insert into site_settings (id, content, updated_at)
     values (1, $1::jsonb, now())
     on conflict (id) do update set content = excluded.content, updated_at = now()`,
    [JSON.stringify(content)],
  );
}

export async function materializeReviews(): Promise<void> {
  const state = await flags();
  if (state.reviews_customized) return;
  const existing = await sql<{ n: number }>("select count(*)::int as n from reviews");
  if (Number(existing[0]?.n ?? 0) === 0) {
    for (let i = 0; i < DEFAULT_REVIEWS.length; i++) {
      const review = DEFAULT_REVIEWS[i];
      await sql(
        "insert into reviews (name, stars, when_label, body, source, sort_order) values ($1, $2, $3, $4, $5, $6)",
        [review.name, review.stars, review.when, review.text, review.source, i],
      );
    }
  }
  await sql("update site_flags set reviews_customized = true where id = 1");
}

export async function materializeGallery(): Promise<void> {
  const state = await flags();
  if (state.gallery_customized) return;
  const existing = await sql<{ n: number }>("select count(*)::int as n from gallery_photos");
  if (Number(existing[0]?.n ?? 0) === 0) {
    for (let i = 0; i < DEFAULT_GALLERY.length; i++) {
      const photo = DEFAULT_GALLERY[i];
      await sql(
        "insert into gallery_photos (static_src, alt, caption, sort_order) values ($1, $2, $3, $4)",
        [photo.src, photo.alt, photo.caption, i],
      );
    }
  }
  await sql("update site_flags set gallery_customized = true where id = 1");
}

export async function currentContent(): Promise<SiteContent> {
  const settings = await sql<SettingsRow>("select content from site_settings where id = 1");
  return settings[0] ? parseContent(settings[0].content) : { ...DEFAULT_CONTENT, hours: [...DEFAULT_CONTENT.hours], stayPerks: DEFAULT_CONTENT.stayPerks.map((p) => [...p] as [string, string]) };
}
