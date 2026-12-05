import type { ReactNode } from "react";
import type { AnyPage, PageOf, PageType } from "@/lib/schemas";
import { AboutView, BureauView, CommissionIndexView, CommissionView } from "./club";
import { EventIndexView, EventView } from "./events";
import { HomeView } from "./home";
import { InitiativeView } from "./initiative";
import { ContactView, LegalView, PartnersView, ResourcesView } from "./misc";
import { NewsIndexView, NewsView } from "./news";
import { ProjectIndexView, ProjectView } from "./projects";

type Renderers = { [K in PageType]: (page: PageOf<K>) => ReactNode };

/** One view per Wagtail page type. Adding a page type without a view fails the type check. */
const renderers: Renderers = {
  "pages.HomePage": (page) => <HomeView page={page} />,
  "pages.AboutPage": (page) => <AboutView page={page} />,
  "pages.BureauPage": (page) => <BureauView page={page} />,
  "pages.CommissionIndexPage": (page) => <CommissionIndexView page={page} />,
  "pages.CommissionPage": (page) => <CommissionView page={page} />,
  "pages.InitiativePage": (page) => <InitiativeView page={page} />,
  "pages.EventIndexPage": (page) => <EventIndexView page={page} />,
  "pages.EventPage": (page) => <EventView page={page} />,
  "pages.NewsIndexPage": (page) => <NewsIndexView page={page} />,
  "pages.NewsPage": (page) => <NewsView page={page} />,
  "pages.ProjectIndexPage": (page) => <ProjectIndexView page={page} />,
  "pages.ProjectPage": (page) => <ProjectView page={page} />,
  "pages.PartnersPage": (page) => <PartnersView page={page} />,
  "pages.ResourcesPage": (page) => <ResourcesView page={page} />,
  "pages.ContactPage": (page) => <ContactView page={page} />,
  "pages.LegalPage": (page) => <LegalView page={page} />,
};

export function renderPage(page: AnyPage): ReactNode {
  const render = renderers[page.meta.type as PageType] as (page: AnyPage) => ReactNode;
  return render(page);
}

export function PageView({ page, status }: { page: AnyPage; status?: string }) {
  if (page.meta.type === "pages.ContactPage") {
    return <ContactView page={page as PageOf<"pages.ContactPage">} status={status} />;
  }
  return <>{renderPage(page)}</>;
}
