import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { Unavailable } from "@/components/ui";
import { ApiError, getPreviewPage } from "@/lib/api";
import { PageView } from "@/views/registry";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Prévisualisation", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ content_type?: string; token?: string }> };

export default async function PreviewPage({ searchParams }: Props) {
  if (!(await draftMode()).isEnabled) notFound();
  const { content_type = "", token = "" } = await searchParams;
  let page;
  try {
    page = await getPreviewPage(content_type, token);
  } catch (error) {
    if (error instanceof ApiError) return <Unavailable />;
    throw error;
  }
  return (
    <>
      <div className="draft-banner" role="status">
        <span>Mode prévisualisation : ce contenu n&apos;est pas public.</span>
        <a href="/api/preview/exit">Quitter</a>
      </div>
      <PageView page={page} />
    </>
  );
}
