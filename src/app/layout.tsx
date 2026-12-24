import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Josiah Ortiz · Professional Barber",
  description:
    "Licensed barber in Elyria, Ohio. Clean cuts, sharp fades, and lineups. Book with Josiah Ortiz at Ohio Exclusive Barbershop.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B0B0D",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta property="og:title" content="Josiah Ortiz · Professional Barber" />
        <meta property="og:description" content="Licensed barber in Elyria, Ohio. Book a cut with Josiah Ortiz." />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body>{children}</body>
    </html>
  );
}
