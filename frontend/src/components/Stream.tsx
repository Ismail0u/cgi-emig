import type { BodyBlock, InitiativeBlock } from "@/lib/schemas";
import { Img } from "./ui";

/**
 * Renders StreamField blocks. Rich text is HTML produced by Wagtail from a restricted set of
 * features (bold, italic, links, lists) and written only by authenticated editors; a strict
 * Content-Security-Policy is added in phase 3 as defence in depth.
 */
export function Stream({ blocks }: { blocks: (BodyBlock | InitiativeBlock)[] }) {
  return (
    <div className="stream">
      {blocks.map((block, index) => {
        const key = block.id ?? `${block.type}-${index}`;
        switch (block.type) {
          case "heading":
            return (
              <h2 key={key} className="block" style={{ fontSize: "var(--fs-lg)" }}>
                {block.value}
              </h2>
            );
          case "paragraph":
            return (
              <div
                key={key}
                className="prose block"
                dangerouslySetInnerHTML={{ __html: block.value }}
              />
            );
          case "image": {
            const { image, alt_text, decorative, caption } = block.value;
            if (!image) return null;
            return (
              <figure key={key} className="block prose">
                <Img image={image} alt={decorative ? "" : alt_text} />
                {caption ? <figcaption>{caption}</figcaption> : null}
              </figure>
            );
          }
          case "callout":
            return (
              <aside key={key} className="callout block">
                <p className="callout__title">{block.value.title}</p>
                <p>{block.value.text}</p>
              </aside>
            );
          case "steps":
            return (
              <div key={key} className="block">
                <h2 style={{ fontSize: "var(--fs-lg)", marginBottom: "var(--s-5)" }}>
                  {block.value.title}
                </h2>
                <ol className="steps">
                  {block.value.steps.map((step) => (
                    <li key={step.title}>
                      <div>
                        <h3>{step.title}</h3>
                        <p>{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            );
          case "pillars":
            return (
              <div key={key} className="block">
                <h2 style={{ fontSize: "var(--fs-lg)", marginBottom: "var(--s-5)" }}>
                  {block.value.title}
                </h2>
                <ul className="pillars">
                  {block.value.pillars.map((pillar) => (
                    <li key={pillar.title}>
                      <h3>{pillar.title}</h3>
                      <p>{pillar.description}</p>
                    </li>
                  ))}
                </ul>
              </div>
            );
        }
      })}
    </div>
  );
}
