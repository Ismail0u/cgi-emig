import Image from "next/image";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { getNavigationPaths, getSiteSettings } from "@/lib/api";
import { CONTACT_PATH, FOOTER_NAV, MAIN_NAV, visible } from "@/lib/nav";
import { safe } from "./ui";

async function livePaths(): Promise<Set<string>> {
  const map = await safe(getNavigationPaths(), new Map<string, string>());
  return new Set(map.keys());
}

export async function SiteHeader() {
  const [paths, settings] = await Promise.all([
    safe(getNavigationPaths(), new Map<string, string>()),
    safe(getSiteSettings(), null),
  ]);
  const live = new Set(paths.keys());
  const items = visible(MAIN_NAV, live);
  const contactHref = live.has(CONTACT_PATH)
    ? `/${CONTACT_PATH}`
    : settings?.email
      ? `mailto:${settings.email}`
      : undefined;
  return (
    <header className="site-header">
      <div className="container site-header__bar">
        <Link className="brand" href="/">
          <Image src="/brand/logo-cgi.png" alt="" width={312} height={240} priority unoptimized />
          <span className="brand__text">
            <strong>Club Génie Industriel</strong>
            <span>EMIG · Niamey</span>
          </span>
        </Link>
        <Navigation
          items={items}
          contactHref={contactHref}
          contactLabel={live.has(CONTACT_PATH) ? "Contact" : "Nous écrire"}
        />
      </div>
    </header>
  );
}

export async function SiteFooter() {
  const [live, settings] = await Promise.all([
    livePaths(),
    safe(getSiteSettings(), null),
  ]);
  const links = visible([...MAIN_NAV, ...FOOTER_NAV], live);
  const social = settings
    ? [
        { label: "LinkedIn", href: settings.linkedin_url, icon: "in" },
        { label: "YouTube", href: settings.youtube_url, icon: "▶" },
        { label: "TikTok", href: settings.tiktok_url, icon: "♪" },
        { label: "Facebook", href: settings.facebook_url, icon: "f" },
        { label: "Instagram", href: settings.instagram_url, icon: "◎" },
      ].filter((item) => item.href)
    : [];
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-brand__logos" aria-label="CGI EMIG">
              <Image src="/brand/logo-cgi.png" alt="Logo du Club Génie Industriel" width={312} height={240} />
              <span className="footer-brand__emig" aria-label="EMIG">EMIG</span>
            </div>
            <p className="footer-motto">{settings?.motto || "Innovation – Rigueur – Performance"}</p>
            <p>{settings?.club_name ?? "Club Génie Industriel de l'EMIG"}, Niamey, Niger.</p>
          </div>
          {social.length > 0 ? (
            <div>
              <h2>Réseaux sociaux</h2>
              <ul className="footer-social">
                {social.map((item) => (
                  <li key={item.label}>
                    <a href={item.href} rel="noopener noreferrer" target="_blank">
                      <span aria-hidden="true">{item.icon}</span>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div>
            <h2>Le site</h2>
            <ul>
              {links.map((item) => (
                <li key={item.path}>
                  <Link href={`/${item.path}`}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Nous joindre</h2>
            {settings ? (
              <ul>
                {settings.email ? (
                  <li>
                    <a href={`mailto:${settings.email}`}>{settings.email}</a>
                  </li>
                ) : null}
                {[settings.phone_primary, settings.phone_secondary]
                  .filter(Boolean)
                  .map((phone) => (
                    <li key={phone}>
                      <a href={`tel:+227${phone}`}>{phone}</a>
                    </li>
                  ))}
                {settings.postal_box ? <li>{settings.postal_box}</li> : null}
                {settings.street_address ? <li>{settings.street_address}</li> : null}
              </ul>
            ) : null}
          </div>
        </div>
        <p className="footer-bottom">
          © 2026 Club Génie Industriel de l&apos;EMIG. Le code du site est sous licence MIT ; le
          nom et le logo du club restent sa propriété.
        </p>
      </div>
    </footer>
  );
}
