import { PageRoute, routeMetadata } from "@/views/route";

export const revalidate = 300;

export const generateMetadata = () => routeMetadata("lerm-azimut-cgi");

export default function Page() {
  return <PageRoute path="lerm-azimut-cgi" />;
}
