import type { ReactNode } from "react";

/** One term/definition pair of an `<dl>`; renders nothing when the value is empty. */
export function Fact({ label, value }: { label: string; value?: ReactNode }) {
  if (!value) return null;
  return (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  );
}
