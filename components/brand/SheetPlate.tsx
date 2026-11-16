import Link from "next/link";
import { Arrow } from "@/components/ui";
import { sheet } from "@/content/drawings";
import { SheetDrawing, type SheetId } from "./SheetDrawing";

/**
 * A sheet from the Hillside House set on paper, with a caption that links to
 * that sheet in the full set. Used on the home, approach, work and journal pages.
 */
export function SheetPlate({
  id,
  className = "",
  pad = "p-4 sm:p-6",
  caption = true,
  project = false,
  note,
  frame = "",
}: {
  id: SheetId;
  className?: string;
  pad?: string;
  caption?: boolean;
  /** add the project name to the caption, where the page doesn't already say it */
  project?: boolean;
  /** a sentence on what the reader should look at on the sheet */
  note?: string;
  /** classes for the paper, e.g. a shared aspect ratio so a row of sheets lines up */
  frame?: string;
}) {
  const s = sheet(id);
  return (
    <figure className={className}>
      <div className={`flex flex-col justify-center border border-rule-strong bg-paper ${pad} ${frame}`}>
        <SheetDrawing id={id} className="w-full text-ink" title={s.description} />
      </div>
      {caption && (
        <figcaption className="mt-3">
          {note && <p className="mb-2 text-small text-graphite">{note}</p>}
          <span className="label flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-graphite">
            <span className="tabular">
              {s.id} · {s.name}
              {project && " · Hillside House, Mill Valley"}
            </span>
            <Link href={`/drawings#${s.id}`} className="link-arrow text-ink">
              <span>
                View sheet
                <span className="sr-only">
                  {" "}
                  {s.id}, {s.name}
                </span>
              </span>
              <Arrow className="size-3" />
            </Link>
          </span>
        </figcaption>
      )}
    </figure>
  );
}
