import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <PageHeader eyebrow="Erreur 404" title="Cette page n'existe pas ou n'est plus publiée." />
      <div className="container page-body">
        <Link className="btn" href="/">
          Retour à l&apos;accueil
        </Link>
      </div>
    </>
  );
}
