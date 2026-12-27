import { PageRoute, routeMetadata } from "@/views/route";

export const revalidate = 300;

export const generateMetadata = () => routeMetadata("projets");

export default function Page() {
  return <PageRoute path="projets" />;
}
