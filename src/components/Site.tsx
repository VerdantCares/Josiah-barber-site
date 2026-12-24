"use client";

import { createContext, useContext, useEffect, useState, type ChangeEvent, type CSSProperties, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { DEFAULT_PUBLIC_SITE, FEATURED_CUTS, type PublicSite } from "@/lib/defaults";
import { mapsUrl, phoneTel } from "@/lib/http";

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

const INSTAGRAM_URL = "https://www.instagram.com/josiiah.3/";
const SiteData = createContext<PublicSite>(DEFAULT_PUBLIC_SITE);

function useSite() {
  return useContext(SiteData);
}

type Group = "Haircuts" | "Beard & shave" | "Kids & seniors" | "Add-ons";
type Service = { name: string; price: string; time: string; detail: string; group: Group };

const SERVICES: Service[] = [
  { name: "Men's Haircut", price: "$35", time: "45 min", detail: "Adult haircut, 13 and older.", group: "Haircuts" },
  { name: "Men's Haircut with Beard Trim", price: "$40", time: "1 hr", detail: "Haircut with beard trim, adult 13 and older.", group: "Haircuts" },
  { name: "Men's Basic Haircut (No Fade)", price: "$30", time: "30 min", detail: "Scissor or guard, same length around the sides and back, lined up.", group: "Haircuts" },
  { name: "Men's Haircut & Shampoo", price: "$35", time: "1 hr", detail: "Haircut finished with a shampoo.", group: "Haircuts" },
  { name: "Men's Line Up & Beard Trim", price: "$30", time: "30 min", detail: "Line up the head and trim the beard.", group: "Beard & shave" },
  { name: "Men's Beard Trim", price: "$25", time: "30 min", detail: "Beard only.", group: "Beard & shave" },
  { name: "Men's Hot Towel Head & Face Shave", price: "$50", time: "1 hr", detail: "Hot towel shave for the head and face.", group: "Beard & shave" },
  { name: "Men's Senior Haircut", price: "$20", time: "30 min", detail: "Senior citizen haircut, 65 and older.", group: "Kids & seniors" },
  { name: "Men's Senior Cut with Beard Trim", price: "$25", time: "30 min", detail: "Senior citizen cut with beard trim, 65 and older.", group: "Kids & seniors" },
  { name: "Men's Senior Haircut & Shampoo", price: "$25", time: "1 hr", detail: "Senior citizen haircut with shampoo, 65 and older.", group: "Kids & seniors" },
  { name: "Boy's Kids Haircut", price: "$25", time: "45 min", detail: "Kids haircut, 12 and under.", group: "Kids & seniors" },
  { name: "Boy's Basic Kids Haircut (No Fade)", price: "$25", time: "30 min", detail: "Scissor or guard, same length around the sides and back, with lineup. 12 and under.", group: "Kids & seniors" },
  { name: "Design", price: "$10", time: "30 min", detail: "Designs vary in price, starting at $5.00.", group: "Add-ons" },
  { name: "Eyebrow with Razor", price: "$10", time: "15 min", detail: "Eyebrows shaped with a razor.", group: "Add-ons" },
];

const GROUPS: ("All" | Group)[] = ["All", "Haircuts", "Beard & shave", "Kids & seniors", "Add-ons"];

const EMPTY_SLOTS = 6;

type PageId = "home" | "book" | "gallery" | "reviews" | "drops";
type SourcePage = "home" | "book" | "drops";
type Go = (p: PageId) => void;

const PAGES: { id: PageId; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "book", label: "Book" },
  { id: "gallery", label: "Gallery" },
  { id: "reviews", label: "Reviews" },
  { id: "drops", label: "Drops" },
];

const wrap: CSSProperties = { maxWidth: 1080, margin: "0 auto", padding: "0 20px" };

const kicker: CSSProperties = { fontFamily: SANS, fontSize: 13, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: C.accent, margin: 0 };
const h1: CSSProperties = { fontFamily: SANS, fontWeight: 700, fontSize: "clamp(34px, 6vw, 56px)", lineHeight: 1.08, letterSpacing: "-0.02em", color: C.text, margin: "10px 0 0" };
const h2: CSSProperties = { fontFamily: SANS, fontWeight: 700, fontSize: "clamp(26px, 4vw, 36px)", lineHeight: 1.15, letterSpacing: "-0.015em", color: C.text, margin: "8px 0 0" };
const body: CSSProperties = { fontFamily: SANS, fontSize: 16, lineHeight: 1.65, color: C.sub, margin: 0 };

const btnBase: CSSProperties = { fontFamily: SANS, fontSize: 15, fontWeight: 600, borderRadius: 10, padding: "13px 22px", cursor: "pointer", textDecoration: "none", display: "inline-block", border: "1px solid transparent", lineHeight: 1.2 };
const primaryBtn: CSSProperties = { ...btnBase, background: "#FFFFFF", color: "#0B0B0D", borderColor: "#FFFFFF" };
const secondaryBtn: CSSProperties = { ...btnBase, background: C.surface, color: C.text, borderColor: "#3F3F46" };

const NAV_CSS = [
  ".jo-nav { display: flex; align-items: center; justify-content: space-between; gap: 16px; max-width: 1080px; margin: 0 auto; padding: 14px 20px; }",
  ".jo-brand { font-family: " + SANS + "; font-size: 18px; font-weight: 700; letter-spacing: -0.01em; color: #FFFFFF; background: none; border: none; cursor: pointer; padding: 0; white-space: nowrap; }",
  ".jo-tabs { display: flex; align-items: center; gap: 4px; }",
  ".jo-tab { font-family: " + SANS + "; font-size: 15px; font-weight: 500; color: #A1A1AA; background: transparent; border: none; border-radius: 8px; padding: 8px 14px; cursor: pointer; white-space: nowrap; }",
  ".jo-tab[aria-current='page'] { color: #FFFFFF; background: #26262C; font-weight: 600; }",
  "@media (max-width: 600px) {",
  "  .jo-nav { flex-direction: column; align-items: stretch; gap: 10px; padding: 12px 14px; }",
  "  .jo-brand { text-align: center; }",
  "  .jo-tabs { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 3px; }",
  "  .jo-tab { padding: 9px 2px; text-align: center; font-size: 13px; }",
  "}",
  "@media (max-width: 360px) {",
  "  .jo-tab { font-size: 12px; padding: 9px 1px; }",
  "}",
].join("\n");

function pageFromHash(): PageId {
  if (typeof window === "undefined") return "home";
  const hash = window.location.hash.replace("#", "");
  if (hash === "book" || hash === "gallery" || hash === "reviews" || hash === "drops") return hash;
  return "home";
}

function CoverImage({ src, alt, ratio }: { src: string; alt: string; ratio: string }) {
  return (
    <img
      src={src}
      alt={alt}
      style={{ width: "100%", aspectRatio: ratio, objectFit: "cover", display: "block" }}
    />
  );
}

function Nav({ page, go }: { page: PageId; go: Go }) {
  return (
    <header style={{ position: "relative", zIndex: 5, background: C.bg, borderBottom: "1px solid " + C.line }}>
      <style>{NAV_CSS}</style>
      <div className="jo-nav">
        <button className="jo-brand" onClick={() => go("home")}>Josiah Ortiz <span style={{ color: C.sub, fontWeight: 500 }}>· Professional Barber</span></button>
        <nav className="jo-tabs" aria-label="Site pages">
          {PAGES.map((p) => (
            <button key={p.id} className="jo-tab" aria-current={page === p.id ? "page" : undefined} onClick={() => go(p.id)}>{p.label}</button>
          ))}
        </nav>
      </div>
    </header>
  );
}

function Section({ children, bg, id }: { children: ReactNode; bg?: string; id?: string }) {
  return (
    <section id={id} style={{ background: bg ?? C.bg, padding: "64px 0" }}>
      <div style={wrap}>{children}</div>
    </section>
  );
}

function PhotoTile({ src, alt, caption, ratio }: { src: string; alt: string; caption: string; ratio?: string }) {
  return (
    <figure style={{ margin: 0, background: C.surface, border: "1px solid " + C.line, borderRadius: 14, overflow: "hidden" }}>
      <CoverImage src={src} alt={alt} ratio={ratio ?? "1200/1600"} />
      <figcaption style={{ fontFamily: SANS, fontSize: 14, color: C.sub, padding: "10px 14px" }}>{caption}</figcaption>
    </figure>
  );
}

function Home({ go }: { go: Go }) {
  const { content } = useSite();
  return (
    <div>
      <section style={{ background: C.bg, padding: "56px 0 40px" }}>
        <div style={{ ...wrap, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 36, alignItems: "center" }}>
          <div>
            <p style={kicker}>{content.heroKicker}</p>
            <h1 style={h1}>{content.heroName}</h1>
            <p style={{ ...body, fontSize: 18, marginTop: 16, maxWidth: 480 }}>
              {content.heroBio}
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 26 }}>
              <button onClick={() => go("book")} style={primaryBtn}>Book an Appointment</button>
              <button onClick={() => go("gallery")} style={secondaryBtn}>See My Work</button>
            </div>
          </div>
          <div style={{ borderRadius: 16, overflow: "hidden", border: "1px solid " + C.line }}>
            <CoverImage src={content.heroPhotoSrc} alt={content.heroPhotoAlt} ratio="960/1200" />
          </div>
        </div>
      </section>

      <Section>
        <div style={{ maxWidth: 720 }}>
          <p style={kicker}>About</p>
          <h2 style={h2}>Hi, I'm Josiah</h2>
          <p style={{ ...body, marginTop: 14 }}>
            I'm a licensed barber with five years behind the chair, focused on clean cuts, sharp fades, and lineups. Everyone is welcome in my chair. This site is my own home online, so my clients can always find me and book with me directly.
          </p>
        </div>
        <CutCollage go={go} />
      </Section>

      <ReviewsHighlight go={go} />

      <StayConnected source="home" />

      <Section>
        <div style={{ background: C.soft, border: "1px solid " + C.line, borderRadius: 16, padding: "28px 26px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
          <div style={{ maxWidth: 600 }}>
            <p style={kicker}>Coming later</p>
            <h2 style={{ ...h2, fontSize: 24 }}>{content.homeDropsHeading}</h2>
            <p style={{ ...body, marginTop: 8 }}>{content.homeDropsBody}</p>
          </div>
          <button onClick={() => go("drops")} style={secondaryBtn}>Join the list →</button>
        </div>
      </Section>
    </div>
  );
}

const CUTS_CSS = [
  ".jo-cuts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; width: 100%; max-width: 420px; margin-top: 22px; }",
  ".jo-cut { position: relative; margin: 0; aspect-ratio: 1 / 1; overflow: hidden; border-radius: 10px; border: 1px solid #26262C; background: #141418; }",
  ".jo-cut img { width: 100%; height: 100%; object-fit: cover; object-position: center; display: block; }",
  ".jo-cut figcaption { position: absolute; left: 0; right: 0; bottom: 0; margin: 0; padding: 18px 8px 7px; font-family: " + SANS + "; font-size: 12px; font-weight: 600; letter-spacing: 0.01em; color: #FFFFFF; background: linear-gradient(to top, rgba(11,11,13,0.78), rgba(11,11,13,0)); }",
  "@media (max-width: 600px) { .jo-cuts { max-width: none; margin-top: 18px; gap: 6px; } .jo-cut figcaption { font-size: 11px; padding: 16px 7px 6px; } }",
].join("\n");

function CutCollage({ go }: { go: Go }) {
  return (
    <div>
      <style>{CUTS_CSS}</style>
      <div className="jo-cuts">
        {FEATURED_CUTS.map((cut) => (
          <figure key={cut.src} className="jo-cut">
            <img src={cut.src} alt={cut.alt} />
            <figcaption>{cut.caption}</figcaption>
          </figure>
        ))}
      </div>
      <div style={{ marginTop: 12 }}>
        <button onClick={() => go("gallery")} style={secondaryBtn}>See Full Gallery</button>
      </div>
    </div>
  );
}

function ReviewsHighlight({ go }: { go: Go }) {
  const { reviews } = useSite();
  const picks = [reviews[0], reviews[5] ?? reviews[1]].filter(Boolean);
  return (
    <Section bg={C.surface} id="reviews">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
        <div>
          <p style={kicker}>Client reviews</p>
          <h2 style={h2}>What clients say about Josiah</h2>
          <p style={{ ...body, marginTop: 8 }}><span style={{ color: "#c28a2c" }}>★★★★★</span> 5.0 · {reviews.length} client reviews mentioning Josiah</p>
        </div>
        <button onClick={() => go("reviews")} style={secondaryBtn}>Read all {reviews.length} reviews →</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 16, marginTop: 22 }}>
        {picks.map((r) => (
          <figure key={r.name + r.when} style={{ margin: 0, background: C.bg, border: "1px solid " + C.line, borderRadius: 14, padding: "20px 20px 18px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
            <div>
              <div style={{ color: "#c28a2c", fontSize: 15, letterSpacing: "0.08em" }} aria-label={r.stars + " out of 5 stars"}>{"★".repeat(r.stars)}{"☆".repeat(5 - r.stars)}</div>
              <blockquote style={{ margin: "10px 0 0", fontFamily: SANS, fontSize: 15, lineHeight: 1.6, color: C.text }}>“{r.text}”</blockquote>
            </div>
            <figcaption style={{ fontFamily: SANS, fontSize: 13, color: C.sub }}>
              <span style={{ fontWeight: 600, color: C.text }}>{r.name}</span> · {r.when} · via {r.source}
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}

function ReviewsPage() {
  const { content, reviews } = useSite();
  return (
    <Section id="reviews-page">
      <p style={kicker}>Client reviews</p>
      <h1 style={h1}>What clients say about Josiah</h1>
      <p style={{ fontFamily: SANS, fontSize: 18, color: C.text, margin: "14px 0 0" }}><span style={{ color: "#c28a2c" }}>5.0 ★</span> · {reviews.length} client reviews mentioning Josiah</p>
      <p style={{ ...body, marginTop: 8, maxWidth: 640 }}>Public reviews of Ohio Exclusive Barbershop in Elyria that mention Josiah by name, shown word for word.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 16, marginTop: 28 }}>
        {reviews.map((r) => (
          <figure key={r.name + r.when} style={{ margin: 0, background: C.surface, border: "1px solid " + C.line, borderRadius: 14, padding: "20px 20px 18px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
            <div>
              <div style={{ color: "#c28a2c", fontSize: 15, letterSpacing: "0.08em" }} aria-label={r.stars + " out of 5 stars"}>{"★".repeat(r.stars)}{"☆".repeat(5 - r.stars)}</div>
              <blockquote style={{ margin: "10px 0 0", fontFamily: SANS, fontSize: 15, lineHeight: 1.6, color: C.text }}>“{r.text}”</blockquote>
            </div>
            <figcaption style={{ fontFamily: SANS, fontSize: 13, color: C.sub }}>
              <span style={{ fontWeight: 600, color: C.text }}>{r.name}</span> · {r.when} · via {r.source}
            </figcaption>
          </figure>
        ))}
      </div>
      <div style={{ marginTop: 36, background: C.surface, border: "1px solid " + C.line, borderRadius: 16, padding: "28px 26px", textAlign: "center" }}>
        <h2 style={{ ...h2, marginTop: 0 }}>Ready for your next cut?</h2>
        <a href={content.squareUrl} target="_blank" rel="noreferrer" style={{ ...primaryBtn, marginTop: 16 }}>Book a Cut</a>
      </div>
    </Section>
  );
}

function Book() {
  const { content } = useSite();
  const squareUrl = content.squareUrl;
  const [group, setGroup] = useState<"All" | Group>("All");
  const [selected, setSelected] = useState<string>("Men's Haircut");
  const [booking, setBooking] = useState<string | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const shown = SERVICES.filter((s) => group === "All" || s.group === group);
  const current = SERVICES.find((s) => s.name === selected) ?? SERVICES[0];
  const booked = SERVICES.find((s) => s.name === booking) ?? null;

  const chip = (active: boolean): CSSProperties => ({
    fontFamily: SANS, fontSize: 14, fontWeight: active ? 600 : 500, padding: "8px 14px", borderRadius: 999,
    border: "1px solid " + (active ? "#FFFFFF" : C.line), background: active ? "#FFFFFF" : C.surface, color: active ? "#0B0B0D" : C.text, cursor: "pointer",
  });
  const dot = (n: number): CSSProperties => ({
    width: 28, height: 28, borderRadius: 999, display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontSize: 13, fontWeight: 600,
    background: step >= n ? "#FFFFFF" : C.soft, color: step >= n ? "#0B0B0D" : C.sub,
  });

  return (
    <div>
      <Section>
        <p style={kicker}>Services & booking</p>
        <h1 style={h1}>Book with Josiah</h1>
        <p style={{ ...body, marginTop: 12, maxWidth: 640 }}>
          My current Elyria service menu, with prices and times from the shop's Square listing. Tap a service to see details, then book through Square.
        </p>
        <div style={{ marginTop: 20 }}>
          <a href={squareUrl} target="_blank" rel="noreferrer" style={primaryBtn}>Book on Square</a>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "32px 0 18px" }}>
          {GROUPS.map((g) => <button key={g} onClick={() => setGroup(g)} style={chip(group === g)}>{g}</button>)}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 20, alignItems: "start" }}>
          <div style={{ background: C.surface, border: "1px solid " + C.line, borderRadius: 14, overflow: "hidden" }}>
            {shown.map((s, i) => {
              const active = s.name === selected;
              return (
                <button key={s.name} onClick={() => setSelected(s.name)} style={{ width: "100%", textAlign: "left", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, padding: "14px 18px", background: active ? C.accentSoft : C.surface, border: "none", borderTop: i === 0 ? "none" : "1px solid " + C.line, borderLeft: "3px solid " + (active ? C.accent : "transparent"), cursor: "pointer" }}>
                  <span>
                    <span style={{ display: "block", fontFamily: SANS, fontSize: 16, fontWeight: 600, color: C.text }}>{s.name}</span>
                    <span style={{ display: "block", fontFamily: SANS, fontSize: 13, color: C.sub, marginTop: 2 }}>{s.time}</span>
                  </span>
                  <span style={{ fontFamily: SANS, fontSize: 16, fontWeight: 600, color: C.accent, whiteSpace: "nowrap" }}>{s.price}</span>
                </button>
              );
            })}
          </div>

          <div style={{ background: C.surface, border: "1px solid " + C.line, borderRadius: 14, padding: 24 }}>
            {!booked ? (
              <div>
                <p style={kicker}>{current.group}</p>
                <h3 style={{ fontFamily: SANS, fontSize: 24, fontWeight: 700, color: C.text, margin: "8px 0 0", letterSpacing: "-0.01em" }}>{current.name}</h3>
                <p style={{ fontFamily: SANS, fontSize: 16, color: C.sub, margin: "8px 0 0" }}><span style={{ fontWeight: 600, color: C.accent }}>{current.price}</span> · {current.time}</p>
                <p style={{ ...body, marginTop: 12 }}>{current.detail}</p>
                <div style={{ marginTop: 20 }}>
                  <button onClick={() => { setBooking(current.name); setStep(1); }} style={primaryBtn}>Book via Square</button>
                </div>
                <p style={{ fontFamily: SANS, fontSize: 13, color: C.sub, marginTop: 12 }}>See how booking this service works, then finish on Square.</p>
              </div>
            ) : (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
                  <span style={dot(1)}>1</span><span style={{ flex: 1, height: 1, background: C.line }} />
                  <span style={dot(2)}>2</span><span style={{ flex: 1, height: 1, background: C.line }} />
                  <span style={dot(3)}>3</span>
                </div>
                {step === 1 && (
                  <div>
                    <p style={kicker}>Step 1 · Service</p>
                    <h3 style={{ fontFamily: SANS, fontSize: 22, fontWeight: 700, color: C.text, margin: "8px 0 6px" }}>{booked.name}</h3>
                    <p style={body}>{booked.price} · {booked.time} · with Josiah Ortiz</p>
                    <p style={{ ...body, marginTop: 12 }}>Next, pick a date and time from Josiah's real availability in Square Appointments.</p>
                  </div>
                )}
                {step === 2 && (
                  <div>
                    <p style={kicker}>Step 2 · Date & time</p>
                    <h3 style={{ fontFamily: SANS, fontSize: 22, fontWeight: 700, color: C.text, margin: "8px 0 6px" }}>Pick a time in Square</h3>
                    <p style={body}>Square shows open slots from Josiah's calendar. Current shop hours are Tuesday–Friday 10–6 and Saturday 10–4.</p>
                  </div>
                )}
                {step === 3 && (
                  <div>
                    <p style={kicker}>Step 3 · Square</p>
                    <h3 style={{ fontFamily: SANS, fontSize: 22, fontWeight: 700, color: C.text, margin: "8px 0 6px" }}>Finish booking on Square</h3>
                    <p style={body}>Open Square to pick your time. The appointment appears on Josiah's Square calendar, and you get Square's confirmation and reminders.</p>
                  </div>
                )}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 20 }}>
                  {step > 1 && <button onClick={() => setStep((step - 1) as 1 | 2)} style={secondaryBtn}>Back</button>}
                  {step < 3 && <button onClick={() => setStep((step + 1) as 2 | 3)} style={primaryBtn}>Next</button>}
                  {step === 3 && <a href={squareUrl} target="_blank" rel="noreferrer" style={primaryBtn}>Open Square booking</a>}
                  <button onClick={() => setBooking(null)} style={{ ...secondaryBtn, borderColor: "transparent", color: C.sub }}>Close</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Section>

      <Section bg={C.surface} id="visit">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 32 }}>
          <div>
            <p style={kicker}>Find me</p>
            <h2 style={h2}>Currently at {content.shopName}</h2>
            <p style={{ ...body, color: C.text, marginTop: 14, whiteSpace: "pre-line" }}>{content.address}</p>
            <p style={{ ...body, marginTop: 6 }}><a href={"tel:" + phoneTel(content.phone)} style={{ color: C.accent, textDecoration: "none" }}>{content.phone}</a></p>
            <a href={mapsUrl(content.address)} target="_blank" rel="noreferrer" style={{ ...secondaryBtn, marginTop: 18 }}>Open in Google Maps</a>
          </div>
          <div>
            <p style={kicker}>Hours</p>
            <div style={{ marginTop: 12 }}>
              {content.hours.map(([day, hrs]) => (
                <div key={day} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid " + C.line, fontFamily: SANS, fontSize: 15 }}>
                  <span style={{ color: C.text }}>{day}</span>
                  <span style={{ color: hrs === "Closed" ? C.sub : C.accent }}>{hrs}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <StayConnected bg={C.surface} source="book" />
    </div>
  );
}

function Gallery() {
  const { gallery, galleryCustomized } = useSite();
  return (
    <Section>
      <p style={kicker}>Gallery</p>
      <h1 style={h1}>My work</h1>
      <p style={{ ...body, marginTop: 12, maxWidth: 620 }}>Clean cuts, sharp fades, and lineups from my chair in Elyria.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 16, marginTop: 28 }}>
        {gallery.map((g) => <PhotoTile key={g.src + g.caption} src={g.src} alt={g.alt} caption={g.caption} />)}
        {!galleryCustomized && Array.from({ length: EMPTY_SLOTS }).map((_, i) => (
          <div key={"slot" + i} style={{ border: "2px dashed #3F3F46", borderRadius: 14, background: C.soft, aspectRatio: "3 / 4", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, color: C.sub, fontFamily: SANS }}>
            <span style={{ width: 40, height: 40, borderRadius: 999, border: "1px solid #3F3F46", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 22, background: C.surface, color: C.text }}>+</span>
            <span style={{ fontSize: 15, fontWeight: 600, color: C.text }}>Add your cut</span>
            <span style={{ fontSize: 12 }}>Photo slot</span>
          </div>
        ))}
      </div>
      {!galleryCustomized ? <p style={{ fontFamily: SANS, fontSize: 13, color: C.sub, marginTop: 16 }}>The empty slots show where more photos from your phone or Instagram can go.</p> : null}
      <div style={{ marginTop: 24 }}>
        <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" style={primaryBtn}>See more on Instagram @josiiah.3</a>
      </div>
    </Section>
  );
}

function Drops() {
  const { content } = useSite();
  return (
    <Section>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>
        <div style={{ textAlign: "center" }}>
          <p style={kicker}>{content.dropsKicker}</p>
          <h1 style={h1}>{content.dropsHeading}</h1>
          <p style={{ ...body, fontSize: 18, marginTop: 14 }}>{content.dropsBody}</p>
        </div>
        <div style={{ marginTop: 28, background: C.surface, border: "1px solid " + C.line, borderRadius: 16, padding: 22 }}>
          <OptInForm buttonLabel="Notify Me" idPrefix="drops" source="drops" />
          <p style={{ fontFamily: SANS, fontSize: 12, color: C.sub, margin: "12px 0 0" }}>{content.dropsNote}</p>
        </div>
      </div>
    </Section>
  );
}

function OptInForm({ buttonLabel, idPrefix, source }: { buttonLabel: string; idPrefix: string; source: SourcePage }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [done, setDone] = useState(false);
  const [savedName, setSavedName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const phoneOk = phone.replace(/\D/g, "").length >= 10;
  const valid = name.trim().length > 1 && emailOk && phoneOk;
  const inputStyle: CSSProperties = { width: "100%", boxSizing: "border-box", fontFamily: SANS, fontSize: 16, padding: "12px 14px", borderRadius: 10, border: "1px solid " + C.line, background: C.bg, color: C.text, outline: "none" };
  const labelStyle: CSSProperties = { display: "block", fontFamily: SANS, fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 6 };

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/signups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, source, company }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not save your sign-up. Please try again.");
        return;
      }
      setSavedName(name.trim());
      setDone(true);
    } catch {
      setError("Could not save your sign-up. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const onEnter = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      void submit();
    }
  };

  if (done) {
    return (
      <div style={{ background: C.accentSoft, border: "1px solid " + C.line, borderRadius: 12, padding: "16px 18px" }}>
        <p style={{ fontFamily: SANS, fontSize: 16, fontWeight: 600, color: C.text, margin: 0 }}>Thanks, {savedName.split(" ")[0]}! You're on the list.</p>
        <p style={{ fontFamily: SANS, fontSize: 13, lineHeight: 1.55, color: C.sub, margin: "6px 0 0" }}>
          I'll use your name, email, and phone number for schedule updates, client deals, and product drops.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void submit();
      }}
    >
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor={idPrefix + "-company"}>Company</label>
        <input id={idPrefix + "-company"} type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e: ChangeEvent<HTMLInputElement>) => setCompany(e.target.value)} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 12 }}>
        <div>
          <label htmlFor={idPrefix + "-name"} style={labelStyle}>Full Name</label>
          <input id={idPrefix + "-name"} type="text" value={name} placeholder="First and last name" autoComplete="name" onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)} onKeyDown={onEnter} style={inputStyle} />
        </div>
        <div>
          <label htmlFor={idPrefix + "-email"} style={labelStyle}>Email</label>
          <input id={idPrefix + "-email"} type="email" value={email} placeholder="you@example.com" autoComplete="email" onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} onKeyDown={onEnter} style={inputStyle} />
        </div>
        <div>
          <label htmlFor={idPrefix + "-phone"} style={labelStyle}>Phone Number</label>
          <input id={idPrefix + "-phone"} type="tel" value={phone} placeholder="(440) 555-0123" autoComplete="tel" onChange={(e: ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)} onKeyDown={onEnter} style={inputStyle} />
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginTop: 16 }}>
        <button type="submit" disabled={!valid || busy} style={{ ...primaryBtn, opacity: valid && !busy ? 1 : 0.55, cursor: valid && !busy ? "pointer" : "default" }}>{busy ? "Saving…" : buttonLabel}</button>
        {error ? <span style={{ fontFamily: SANS, fontSize: 13, color: C.accent }}>{error}</span> : null}
      </div>
    </form>
  );
}

function StayConnected({ bg, source }: { bg?: string; source: SourcePage }) {
  const { content } = useSite();
  const perks = content.stayPerks;
  return (
    <Section bg={bg} id="stay-connected">
      <div style={{ background: C.surface, border: "1px solid " + C.line, borderRadius: 16, padding: "30px 26px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 28, alignItems: "start" }}>
          <div>
            <p style={kicker}>{content.stayKicker}</p>
            <h2 style={h2}>{content.stayHeading}</h2>
            <p style={{ ...body, marginTop: 10 }}>{content.stayBody}</p>
            <ul style={{ listStyle: "none", padding: 0, margin: "18px 0 0" }}>
              {perks.map(([t, d]) => (
                <li key={t} style={{ display: "flex", gap: 12, padding: "10px 0", borderTop: "1px solid " + C.line }}>
                  <span style={{ width: 8, height: 8, borderRadius: 999, background: C.accent, marginTop: 8, flexShrink: 0 }} />
                  <span>
                    <span style={{ display: "block", fontFamily: SANS, fontSize: 15, fontWeight: 600, color: C.text }}>{t}</span>
                    <span style={{ display: "block", fontFamily: SANS, fontSize: 14, color: C.sub, marginTop: 2 }}>{d}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div style={{ background: C.bg, border: "1px solid " + C.line, borderRadius: 14, padding: 20 }}>
            <OptInForm buttonLabel="Join the List" idPrefix={source} source={source} />
          </div>
        </div>
      </div>
    </Section>
  );
}

function Footer({ go }: { go: Go }) {
  const { content } = useSite();
  const fl: CSSProperties = { fontFamily: SANS, fontSize: 14, color: C.sub, textDecoration: "none", background: "none", border: "none", cursor: "pointer", padding: 0 };
  return (
    <footer style={{ background: C.surface, borderTop: "1px solid " + C.line, padding: "28px 0" }}>
      <div style={{ ...wrap, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <div>
          <p style={{ fontFamily: SANS, fontSize: 15, fontWeight: 700, color: C.text, margin: 0 }}>Josiah Ortiz · Professional Barber</p>
          <p style={{ fontFamily: SANS, fontSize: 13, color: C.sub, margin: "4px 0 0" }}>Elyria, Ohio · Currently at {content.shopName} Barbershop · Booking by Square Appointments</p>
        </div>
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
          {PAGES.map((p) => <button key={p.id} style={fl} onClick={() => go(p.id)}>{p.label}</button>)}
          <a style={{ ...fl, color: C.accent }} href={INSTAGRAM_URL} target="_blank" rel="noreferrer">@josiiah.3</a>
        </div>
      </div>
    </footer>
  );
}

export function Site({ initial = DEFAULT_PUBLIC_SITE }: { initial?: PublicSite }) {
  const [page, setPage] = useState<PageId>("home");

  useEffect(() => {
    setPage(pageFromHash());
    const onHash = () => setPage(pageFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const go: Go = (p) => {
    setPage(p);
    const next = p === "home" ? window.location.pathname : "#" + p;
    if (p === "home") {
      window.history.replaceState(null, "", window.location.pathname);
    } else {
      window.history.replaceState(null, "", next);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  };

  return (
    <SiteData.Provider value={initial}>
    <div className="jo-site" style={{ background: C.bg, color: C.text, minHeight: "100%", overflow: "visible", WebkitOverflowScrolling: "touch", fontFamily: SANS } as CSSProperties}>
      <Nav page={page} go={go} />
      {page === "home" && <Home go={go} />}
      {page === "book" && <Book />}
      {page === "gallery" && <Gallery />}
      {page === "reviews" && <ReviewsPage />}
      {page === "drops" && <Drops />}
      <Footer go={go} />
    </div>
    </SiteData.Provider>
  );
}
