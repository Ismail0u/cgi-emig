import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/Site";
import { siteUrl } from "@/lib/env";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/components/buttons.css";
import "@/styles/components/header.css";
import "@/styles/components/footer.css";
import "@/styles/components/layout.css";
import "@/styles/components/hero.css";
import "@/styles/components/initiatives.css";
import "@/styles/components/lists.css";
import "@/styles/components/cards.css";
import "@/styles/components/prose.css";
import "@/styles/components/states.css";

const archivo = localFont({
  src: "../fonts/archivo-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Club Génie Industriel – EMIG", template: "%s – CGI EMIG" },
  description: "Site officiel du Club Génie Industriel de l'EMIG, à Niamey.",
  openGraph: { images: [{ url: "/share-image.svg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", images: ["/share-image.svg"] },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={archivo.variable}>
      <body>
        <a className="skip-link" href="#contenu">
          Aller au contenu
        </a>
        <SiteHeader />
        <main id="contenu">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
