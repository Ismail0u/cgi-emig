import Image from "next/image";
import Link from "next/link";
import { getNavigationPaths, getSiteSettings } from "@/lib/api";
import { CONTACT_PATH, FOOTER_NAV, MAIN_NAV, visible } from "@/lib/nav";
import { safe } from "./ui";

async function livePaths(): Promise<Set<string>> {
  const map = await safe(getNavigationPaths(), new Map<string, string>());
  return new Set(map.keys());
}

export async function SiteHeader() {
  const live = await livePaths();
  const items = visible(MAIN_NAV, live);
  const hasContact = live.has(CONTACT_PATH);
  const links = (
    <ul>
      {items.map((item) => (
        <li key={item.path}>
          <Link href={`/${item.path}`}>{item.label}</Link>
        </li>
      ))}
      {hasContact ? (
        <li>
          <Link className="btn" href={`/${CONTACT_PATH}`}>
            Contact
          </Link>
        </li>
      ) : null}
    </ul>
  );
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
        <nav className="nav-desktop" aria-label="Navigation principale">
          {links}
        </nav>
        <details className="nav-mobile">
          <summary>Menu</summary>
          <nav aria-label="Navigation principale (mobile)">{links}</nav>
        </details>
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
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="footer-motto">{settings?.motto || "Innovation – Rigueur – Performance"}</p>
            <p>{settings?.club_name ?? "Club Génie Industriel de l'EMIG"}, Niamey, Niger.</p>
          </div>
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
