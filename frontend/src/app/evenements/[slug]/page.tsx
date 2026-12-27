import { PageRoute, routeMetadata, slugsOf } from "@/views/route";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => slugsOf("pages.EventPage");

export async function generateMetadata({ params }: Props) {
  return routeMetadata(`evenements/${(await params).slug}`);
}

export default async function Page({ params }: Props) {
  return <PageRoute path={`evenements/${(await params).slug}`} />;
}
