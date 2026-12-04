import "./globals.css";

export const metadata = {
  title: "Sameer Garments — Gents & Ladies · Chowk Azam, Layyah",
  description:
    "Sameer Garments, Sadar Bazar, Chowk Azam, Layyah. Two shops — Gents and Ladies — under one roof. Shalwar kameez, waistcoats, embroidered formals, printed lawn and kurtis. Order on WhatsApp: 0314-7876224. Price on WhatsApp.",
  openGraph: {
    title: "Sameer Garments — Gents & Ladies · Chowk Azam, Layyah",
    description:
      "Two shops. One standard of elegance. Gents and ladies clothing in Sadar Bazar, Chowk Azam — order on WhatsApp, price on WhatsApp.",
    type: "website",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
