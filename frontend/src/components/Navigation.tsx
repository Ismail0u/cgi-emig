"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavEntry } from "@/lib/nav";

function NavigationLinks({
  items,
  contactHref,
  contactLabel,
  pathname,
}: {
  items: NavEntry[];
  contactHref?: string;
  contactLabel: string;
  pathname: string;
}) {
  const isCurrent = (path: string) => pathname === `/${path}` || pathname.startsWith(`/${path}/`);
  return (
    <ul>
      {items.map((item) => {
        const active = isCurrent(item.path);
        return (
          <li key={item.path}>
            <Link
              className={active ? "nav-link nav-link--active" : "nav-link"}
              href={`/${item.path}`}
              aria-current={active ? "page" : undefined}
              onClick={(event) => {
                const menu = event.currentTarget.closest("details");
                if (menu) menu.open = false;
              }}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
      {contactHref ? (
        <li>
          {contactHref.startsWith("mailto:") ? (
            <a
              className="nav-link nav-link--cta"
              href={contactHref}
              onClick={(event) => {
                const menu = event.currentTarget.closest("details");
                if (menu) menu.open = false;
              }}
            >
              {contactLabel}
            </a>
          ) : (
            <Link
              className={`nav-link nav-link--cta${isCurrent("contact") ? " nav-link--active" : ""}`}
              href={contactHref}
              aria-current={isCurrent("contact") ? "page" : undefined}
              onClick={(event) => {
                const menu = event.currentTarget.closest("details");
                if (menu) menu.open = false;
              }}
            >
              {contactLabel}
            </Link>
          )}
        </li>
      ) : null}
    </ul>
  );
}

export function Navigation({
  items,
  contactHref,
  contactLabel,
}: {
  items: NavEntry[];
  contactHref?: string;
  contactLabel: string;
}) {
  const pathname = usePathname() ?? "/";
  const links = (
    <NavigationLinks
      items={items}
      contactHref={contactHref}
      contactLabel={contactLabel}
      pathname={pathname}
    />
  );
  return (
    <>
      <nav className="nav-desktop" aria-label="Navigation principale">
        {links}
      </nav>
      <details className="nav-mobile">
        <summary>
          Menu <span className="nav-mobile__icon" aria-hidden="true" />
        </summary>
        <nav aria-label="Navigation principale sur mobile">{links}</nav>
      </details>
    </>
  );
}
