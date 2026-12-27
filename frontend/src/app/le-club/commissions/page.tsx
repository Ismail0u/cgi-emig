import { PageRoute, routeMetadata } from "@/views/route";

export const revalidate = 300;

export const generateMetadata = () => routeMetadata("le-club/commissions");

export default function Page() {
  return <PageRoute path="le-club/commissions" />;
}
