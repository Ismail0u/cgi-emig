import { PageRoute, routeMetadata } from "@/views/route";

export const revalidate = 300;

export const generateMetadata = () => routeMetadata("mentions-legales");

export default function Page() {
  return <PageRoute path="mentions-legales" />;
}
