import { PageRoute, routeMetadata, slugsOf } from "@/views/route";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => slugsOf("pages.ProjectPage");

export async function generateMetadata({ params }: Props) {
  return routeMetadata(`projets/${(await params).slug}`);
}

export default async function Page({ params }: Props) {
  return <PageRoute path={`projets/${(await params).slug}`} />;
}
