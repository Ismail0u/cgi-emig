import { PageRoute, routeMetadata, slugsOf } from "@/views/route";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => slugsOf("pages.CommissionPage");

export async function generateMetadata({ params }: Props) {
  return routeMetadata(`le-club/commissions/${(await params).slug}`);
}

export default async function Page({ params }: Props) {
  return <PageRoute path={`le-club/commissions/${(await params).slug}`} />;
}
