"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container page-body">
      <h1 className="page-title">Une erreur est survenue.</h1>
      <p className="page-lede">Le contenu n&apos;a pas pu être affiché. Vous pouvez réessayer.</p>
      <button className="btn" onClick={() => reset()}>
        Réessayer
      </button>
    </div>
  );
}
