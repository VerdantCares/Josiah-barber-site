"use client";

import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { DEFAULT_CONTENT, type GalleryItem, type ReviewItem, type SiteContent } from "@/lib/defaults";

const C = {
  bg: "#0B0B0D",
  surface: "#141418",
  soft: "#1C1C22",
  line: "#26262C",
  text: "#FFFFFF",
  sub: "#A1A1AA",
  accent: "#FFFFFF",
  accentSoft: "#26262C",
};
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

type Tab = "content" | "photos" | "reviews" | "contacts" | "account";
type Contact = { id: number; name: string; email: string; phone: string; source: string; date: string };

const page: CSSProperties = { minHeight: "100vh", background: C.bg, color: C.text, fontFamily: SANS };
const card: CSSProperties = { background: C.surface, border: "1px solid " + C.line, borderRadius: 16, padding: 18 };
const label: CSSProperties = { display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6 };
const input: CSSProperties = { width: "100%", boxSizing: "border-box", fontFamily: SANS, fontSize: 16, padding: "12px 14px", borderRadius: 10, border: "1px solid " + C.line, background: C.bg, color: C.text };
const primary: CSSProperties = { fontFamily: SANS, fontSize: 16, fontWeight: 600, borderRadius: 12, padding: "14px 18px", border: "none", background: "#FFFFFF", color: "#0B0B0D", cursor: "pointer", width: "100%" };
const secondary: CSSProperties = { ...primary, background: C.surface, color: C.text, border: "1px solid #3F3F46" };

async function api(path: string, init?: RequestInit) {
  const res = await fetch(path, { credentials: "same-origin", ...init });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

export function AdminApp() {
  const [ready, setReady] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [tab, setTab] = useState<Tab>("content");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function refreshSession() {
    const { data } = await api("/api/admin/session");
    setSetupRequired(Boolean(data.setupRequired));
    setSignedIn(Boolean(data.signedIn));
    setReady(true);
  }

  useEffect(() => {
    void refreshSession();
  }, []);

  if (!ready) {
    return <main style={{ ...page, padding: 24 }}><p style={{ color: C.sub }}>Loading…</p></main>;
  }

  if (setupRequired || !signedIn) {
    return (
      <AuthScreen
        setup={setupRequired}
        error={error}
        onError={setError}
        onDone={() => {
          setError("");
          void refreshSession();
        }}
      />
    );
  }

  return (
    <main style={page}>
      <header style={{ borderBottom: "1px solid " + C.line, background: C.bg, padding: "16px 16px 12px" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: C.accent }}>Private admin</p>
          <h1 style={{ margin: "6px 0 0", fontSize: 28, letterSpacing: "-0.02em" }}>Josiah Ortiz</h1>
          <p style={{ margin: "6px 0 0", color: C.sub, fontSize: 14 }}>Edit the site from your phone. Changes show on the public pages right away.</p>
        </div>
      </header>
      <nav style={{ maxWidth: 720, margin: "0 auto", padding: "12px 12px 0", display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 6 }}>
        {([
          ["content", "Text"],
          ["photos", "Photos"],
          ["reviews", "Reviews"],
          ["contacts", "List"],
          ["account", "Account"],
        ] as [Tab, string][]).map(([id, name]) => (
          <button
            key={id}
            onClick={() => { setTab(id); setNotice(""); setError(""); }}
            style={{
              fontFamily: SANS, fontSize: 13, fontWeight: tab === id ? 700 : 500, padding: "12px 4px", borderRadius: 10, border: "none",
              background: tab === id ? C.accentSoft : C.surface, color: tab === id ? C.accent : C.sub, cursor: "pointer",
            }}
          >
            {name}
          </button>
        ))}
      </nav>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: 16, display: "grid", gap: 14 }}>
        {notice ? <p style={{ margin: 0, color: C.accent, fontWeight: 600 }}>{notice}</p> : null}
        {error ? <p style={{ margin: 0, color: C.accent }}>{error}</p> : null}
        {tab === "content" && <ContentPanel onNotice={setNotice} onError={setError} />}
        {tab === "photos" && <PhotosPanel onNotice={setNotice} onError={setError} />}
        {tab === "reviews" && <ReviewsPanel onNotice={setNotice} onError={setError} />}
        {tab === "contacts" && <ContactsPanel onError={setError} />}
        {tab === "account" && (
          <AccountPanel
            onNotice={setNotice}
            onError={setError}
            onLogout={() => {
              setSignedIn(false);
              setNotice("");
            }}
          />
        )}
        <a href="/" style={{ color: C.accent, textAlign: "center", padding: "8px 0 24px" }}>View public site</a>
      </div>
    </main>
  );
}

function AuthScreen({ setup, error, onError, onDone }: { setup: boolean; error: string; onError: (v: string) => void; onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    onError("");
    const path = setup ? "/api/admin/setup" : "/api/admin/login";
    const { res, data } = await api(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(setup ? { password, confirm } : { password }),
    });
    setBusy(false);
    if (!res.ok || !data.ok) {
      onError(data.error || "Could not sign in.");
      return;
    }
    onDone();
  }

  return (
    <main style={{ ...page, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <form onSubmit={(e) => void submit(e)} style={{ ...card, width: "100%", maxWidth: 420 }}>
        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: C.accent }}>Josiah Ortiz · Professional Barber</p>
        <h1 style={{ margin: "8px 0 0", fontSize: 28 }}>{setup ? "Create your admin password" : "Admin login"}</h1>
        <p style={{ color: C.sub, lineHeight: 1.5 }}>
          {setup ? "This is a one-time setup. Choose a password you can remember on your phone." : "Enter your admin password to edit the site."}
        </p>
        <label style={label} htmlFor="admin-password">Password</label>
        <input id="admin-password" type="password" autoComplete={setup ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} style={input} />
        {setup ? (
          <div style={{ marginTop: 12 }}>
            <label style={label} htmlFor="admin-confirm">Confirm password</label>
            <input id="admin-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} style={input} />
          </div>
        ) : null}
        {error ? <p style={{ color: C.accent }}>{error}</p> : null}
        <button type="submit" disabled={busy} style={{ ...primary, marginTop: 16, opacity: busy ? 0.6 : 1 }}>{busy ? "Saving…" : setup ? "Save password" : "Sign in"}</button>
      </form>
    </main>
  );
}

function Field({ id, title, value, onChange, multiline }: { id: string; title: string; value: string; onChange: (v: string) => void; multiline?: boolean }) {
  return (
    <div>
      <label style={label} htmlFor={id}>{title}</label>
      {multiline ? (
        <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} rows={4} style={{ ...input, resize: "vertical" }} />
      ) : (
        <input id={id} value={value} onChange={(e) => onChange(e.target.value)} style={input} />
      )}
    </div>
  );
}

function ContentPanel({ onNotice, onError }: { onNotice: (v: string) => void; onError: (v: string) => void }) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void api("/api/admin/content").then(({ data }) => {
      if (data.content) setContent(data.content);
    });
  }, []);

  function set<K extends keyof SiteContent>(key: K, value: SiteContent[K]) {
    setContent((prev) => ({ ...prev, [key]: value }));
  }

  async function save() {
    setBusy(true);
    onError("");
    const { res, data } = await api("/api/admin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(content),
    });
    setBusy(false);
    if (!res.ok || !data.ok) {
      onError(data.error || "Could not save.");
      return;
    }
    setContent(data.content);
    onNotice("Saved. The public site is updated.");
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <section style={card}>
        <h2 style={{ margin: "0 0 12px", fontSize: 20 }}>Hero</h2>
        <div style={{ display: "grid", gap: 12 }}>
          <Field id="hero-kicker" title="Small heading" value={content.heroKicker} onChange={(v) => set("heroKicker", v)} />
          <Field id="hero-name" title="Name / headline" value={content.heroName} onChange={(v) => set("heroName", v)} />
          <Field id="hero-bio" title="Subtitle / bio" value={content.heroBio} onChange={(v) => set("heroBio", v)} multiline />
        </div>
      </section>
      <section style={card}>
        <h2 style={{ margin: "0 0 12px", fontSize: 20 }}>Shop</h2>
        <div style={{ display: "grid", gap: 12 }}>
          <Field id="shop-name" title="Shop name" value={content.shopName} onChange={(v) => set("shopName", v)} />
          <Field id="shop-address" title="Address" value={content.address} onChange={(v) => set("address", v)} multiline />
          <Field id="shop-phone" title="Phone" value={content.phone} onChange={(v) => set("phone", v)} />
          <Field id="square-url" title="Square booking URL" value={content.squareUrl} onChange={(v) => set("squareUrl", v)} />
          {content.hours.map(([day, hours], i) => (
            <Field
              key={day}
              id={"hours-" + day}
              title={day}
              value={hours}
              onChange={(v) => {
                const next = content.hours.map((pair, idx) => (idx === i ? [pair[0], v] as [string, string] : pair));
                set("hours", next);
              }}
            />
          ))}
        </div>
      </section>
      <section style={card}>
        <h2 style={{ margin: "0 0 12px", fontSize: 20 }}>Stay Connected</h2>
        <div style={{ display: "grid", gap: 12 }}>
          <Field id="stay-heading" title="Heading" value={content.stayHeading} onChange={(v) => set("stayHeading", v)} />
          <Field id="stay-body" title="Copy" value={content.stayBody} onChange={(v) => set("stayBody", v)} multiline />
          {content.stayPerks.map((perk, i) => (
            <div key={i} style={{ display: "grid", gap: 8 }}>
              <Field id={"perk-title-" + i} title={"Perk " + (i + 1)} value={perk[0]} onChange={(v) => {
                const next = content.stayPerks.map((item, idx) => (idx === i ? [v, item[1]] as [string, string] : item));
                set("stayPerks", next);
              }} />
              <Field id={"perk-detail-" + i} title="Detail" value={perk[1]} onChange={(v) => {
                const next = content.stayPerks.map((item, idx) => (idx === i ? [item[0], v] as [string, string] : item));
                set("stayPerks", next);
              }} />
            </div>
          ))}
        </div>
      </section>
      <section style={card}>
        <h2 style={{ margin: "0 0 12px", fontSize: 20 }}>Drops</h2>
        <div style={{ display: "grid", gap: 12 }}>
          <Field id="drops-heading" title="Heading" value={content.dropsHeading} onChange={(v) => {
            set("dropsHeading", v);
            set("homeDropsHeading", v);
          }} />
          <Field id="drops-body" title="Copy" value={content.dropsBody} onChange={(v) => {
            set("dropsBody", v);
            set("homeDropsBody", v);
          }} multiline />
          <Field id="drops-note" title="Form note" value={content.dropsNote} onChange={(v) => set("dropsNote", v)} multiline />
        </div>
      </section>
      <button onClick={() => void save()} disabled={busy} style={primary}>{busy ? "Saving…" : "Save text"}</button>
    </div>
  );
}

function PhotosPanel({ onNotice, onError }: { onNotice: (v: string) => void; onError: (v: string) => void }) {
  const [hero, setHero] = useState(DEFAULT_CONTENT.heroPhotoSrc);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);

  async function reload() {
    const content = await api("/api/admin/content");
    if (content.data.content?.heroPhotoSrc) setHero(content.data.content.heroPhotoSrc);
    const photos = await api("/api/admin/gallery");
    if (photos.data.gallery) setGallery(photos.data.gallery);
  }

  useEffect(() => {
    void reload();
  }, []);

  async function uploadHero(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    onError("");
    const form = new FormData();
    form.set("photo", file);
    const res = await fetch("/api/admin/hero", { method: "POST", body: form, credentials: "same-origin" });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok || !data.ok) {
      onError(data.error || "Could not upload that photo.");
      return;
    }
    setHero(data.src);
    onNotice("Hero photo updated.");
  }

  async function uploadGallery(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    onError("");
    const form = new FormData();
    form.set("photo", file);
    form.set("caption", caption || "Fresh cut");
    const res = await fetch("/api/admin/gallery", { method: "POST", body: form, credentials: "same-origin" });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok || !data.ok) {
      onError(data.error || "Could not upload that photo.");
      return;
    }
    setGallery(data.gallery);
    setCaption("");
    onNotice("Gallery photo added.");
  }

  async function removePhoto(photo: GalleryItem) {
    setBusy(true);
    const { res, data } = await api("/api/admin/gallery", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: photo.id, src: photo.src }),
    });
    setBusy(false);
    if (!res.ok || !data.ok) {
      onError(data.error || "Could not remove that photo.");
      return;
    }
    setGallery(data.gallery);
    onNotice("Photo removed.");
  }

  async function move(index: number, dir: -1 | 1) {
    const next = index + dir;
    if (next < 0 || next >= gallery.length) return;
    const copy = gallery.slice();
    const [item] = copy.splice(index, 1);
    copy.splice(next, 0, item);
    setGallery(copy);
    const payload = copy.every((photo) => photo.id) ? { ids: copy.map((photo) => photo.id) } : { srcs: copy.map((photo) => photo.src) };
    const { res, data } = await api("/api/admin/gallery", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok || !data.ok) {
      onError(data.error || "Could not reorder photos.");
      void reload();
      return;
    }
    setGallery(data.gallery);
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <section style={card}>
        <h2 style={{ margin: "0 0 12px", fontSize: 20 }}>Home portrait</h2>
        <img src={hero} alt="Current hero portrait" style={{ width: "100%", maxWidth: 280, borderRadius: 14, border: "1px solid " + C.line }} />
        <label style={{ ...secondary, display: "block", textAlign: "center", marginTop: 12 }}>
          Replace from photo library
          <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => void uploadHero(e.target.files?.[0])} />
        </label>
      </section>
      <section style={card}>
        <h2 style={{ margin: "0 0 12px", fontSize: 20 }}>Gallery</h2>
        <Field id="caption" title="Caption for the next photo" value={caption} onChange={setCaption} />
        <label style={{ ...primary, display: "block", textAlign: "center", marginTop: 12 }}>
          Add photo from library
          <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => void uploadGallery(e.target.files?.[0])} />
        </label>
        <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
          {gallery.map((photo, index) => (
            <div key={photo.src} style={{ border: "1px solid " + C.line, borderRadius: 14, overflow: "hidden" }}>
              <img src={photo.src} alt={photo.alt} style={{ width: "100%", aspectRatio: "3 / 4", objectFit: "cover" }} />
              <div style={{ padding: 12 }}>
                <p style={{ margin: "0 0 10px", fontWeight: 600 }}>{photo.caption}</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                  <button onClick={() => void move(index, -1)} style={secondary}>Up</button>
                  <button onClick={() => void move(index, 1)} style={secondary}>Down</button>
                  <button onClick={() => void removePhoto(photo)} style={secondary}>Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ReviewsPanel({ onNotice, onError }: { onNotice: (v: string) => void; onError: (v: string) => void }) {
  const empty = { name: "", stars: 5, when: "", text: "", source: "" };
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [draft, setDraft] = useState(empty);
  const [editing, setEditing] = useState<number | null>(null);

  async function reload() {
    const { data } = await api("/api/admin/reviews");
    if (data.reviews) setReviews(data.reviews);
  }

  useEffect(() => {
    void reload();
  }, []);

  async function save() {
    onError("");
    const path = "/api/admin/reviews";
    const { res, data } = await api(path, {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing ? { ...draft, id: editing } : draft),
    });
    if (!res.ok || !data.ok) {
      onError(data.error || "Could not save that review.");
      return;
    }
    setReviews(data.reviews);
    setDraft(empty);
    setEditing(null);
    onNotice(editing ? "Review updated." : "Review added.");
  }

  async function remove(id: number) {
    const { res, data } = await api("/api/admin/reviews", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!res.ok || !data.ok) {
      onError(data.error || "Could not delete that review.");
      return;
    }
    setReviews(data.reviews);
    onNotice("Review deleted.");
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <section style={card}>
        <h2 style={{ margin: "0 0 12px", fontSize: 20 }}>{editing ? "Edit review" : "Add a review"}</h2>
        <div style={{ display: "grid", gap: 12 }}>
          <Field id="review-name" title="Name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
          <Field id="review-when" title="When" value={draft.when} onChange={(v) => setDraft({ ...draft, when: v })} />
          <Field id="review-source" title="Source" value={draft.source} onChange={(v) => setDraft({ ...draft, source: v })} />
          <Field id="review-text" title="Review" value={draft.text} onChange={(v) => setDraft({ ...draft, text: v })} multiline />
        </div>
        <button onClick={() => void save()} style={{ ...primary, marginTop: 12 }}>{editing ? "Save review" : "Add review"}</button>
      </section>
      {reviews.map((review) => (
        <section key={review.id ?? review.name} style={card}>
          <p style={{ margin: 0, color: "#c28a2c" }}>{"★".repeat(review.stars)}</p>
          <p style={{ margin: "8px 0", lineHeight: 1.5 }}>{review.text}</p>
          <p style={{ margin: 0, color: C.sub, fontSize: 13 }}>{review.name} · {review.when} · {review.source}</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
            <button
              style={secondary}
              onClick={() => {
                setEditing(review.id ?? null);
                setDraft({ name: review.name, stars: review.stars, when: review.when, text: review.text, source: review.source });
              }}
            >
              Edit
            </button>
            <button style={secondary} onClick={() => review.id && void remove(review.id)}>Delete</button>
          </div>
        </section>
      ))}
    </div>
  );
}

function ContactsPanel({ onError }: { onError: (v: string) => void }) {
  const [contacts, setContacts] = useState<Contact[]>([]);

  useEffect(() => {
    void api("/api/admin/contacts").then(({ res, data }) => {
      if (!res.ok) {
        onError(data.error || "Could not load the client list.");
        return;
      }
      setContacts(data.contacts || []);
    });
  }, [onError]);

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <a href="/api/admin/contacts/export" style={{ ...primary, textAlign: "center", textDecoration: "none" }}>Export CSV</a>
      {contacts.length === 0 ? <p style={{ color: C.sub }}>No sign-ups yet.</p> : null}
      {contacts.map((contact) => (
        <section key={contact.id} style={card}>
          <p style={{ margin: 0, fontWeight: 700 }}>{contact.name}</p>
          <p style={{ margin: "6px 0 0" }}>{contact.email}</p>
          <p style={{ margin: "4px 0 0" }}>{contact.phone}</p>
          <p style={{ margin: "8px 0 0", color: C.sub, fontSize: 13 }}>{contact.source} · {new Date(contact.date).toLocaleString()}</p>
        </section>
      ))}
    </div>
  );
}

function AccountPanel({ onNotice, onError, onLogout }: { onNotice: (v: string) => void; onError: (v: string) => void; onLogout: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");

  async function change() {
    onError("");
    const { res, data } = await api("/api/admin/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current, next, confirm }),
    });
    if (!res.ok || !data.ok) {
      onError(data.error || "Could not change the password.");
      return;
    }
    setCurrent("");
    setNext("");
    setConfirm("");
    onNotice("Password changed.");
  }

  async function logout() {
    await api("/api/admin/logout", { method: "POST" });
    onLogout();
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <section style={card}>
        <h2 style={{ margin: "0 0 12px", fontSize: 20 }}>Change password</h2>
        <div style={{ display: "grid", gap: 12 }}>
          <div>
            <label style={label} htmlFor="current-password">Current password</label>
            <input id="current-password" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} style={input} />
          </div>
          <div>
            <label style={label} htmlFor="next-password">New password</label>
            <input id="next-password" type="password" value={next} onChange={(e) => setNext(e.target.value)} style={input} />
          </div>
          <div>
            <label style={label} htmlFor="confirm-password">Confirm new password</label>
            <input id="confirm-password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} style={input} />
          </div>
        </div>
        <button onClick={() => void change()} style={{ ...primary, marginTop: 12 }}>Change password</button>
      </section>
      <button onClick={() => void logout()} style={secondary}>Sign out</button>
    </div>
  );
}
