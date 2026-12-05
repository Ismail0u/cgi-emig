import { PageRoute, routeMetadata } from "@/views/route";

export const revalidate = 300;

export const generateMetadata = () => routeMetadata("contact");

export default function Page() {
  return <PageRoute path="contact" />;
}
