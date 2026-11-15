import Link from "next/link";
import { Photo } from "@/components/Photo";
import { Arrow, SectionHead } from "@/components/ui";
import { formatDate, posts } from "@/content/journal";

export function JournalCard({ post, headingLevel = "h3" }: { post: (typeof posts)[number]; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <article className="h-full">
      <Link href={`/journal/${post.slug}`} className="plate-link group flex h-full flex-col">
        <div className="crop-marks">
          <div className="plate aspect-[3/2]">
            <Photo k={post.image} sizes="(min-width: 768px) 32vw, 100vw" alt="" />
          </div>
        </div>
        <p className="label mt-4 flex gap-3 text-graphite">
          <span>{post.category}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </p>
        <H className="heading mt-2.5 text-h3 leading-[1.15]">
          <span className="link-draw">{post.title}</span>
        </H>
        <p className="mt-3 max-w-[46ch] text-small text-graphite">{post.dek}</p>
        <p className="label mt-auto pt-5 text-graphite">{post.minutes} min read</p>
      </Link>
    </article>
  );
}

export function JournalTeaser() {
  return (
    <section aria-labelledby="journal-title" className="py-[var(--section-y)]">
      <div className="shell">
        <SectionHead sheet="A-700" title="Journal" meta="Notes from the studio" />
        <div className="mt-12 flex flex-wrap items-end justify-between gap-6 md:mt-20">
          <h2 id="journal-title" className="heading text-h2">
            Before you build in Marin.
          </h2>
          <Link href="/journal" className="link-arrow">
            All articles
            <Arrow />
          </Link>
        </div>
        <ul className="mt-12 grid gap-x-[var(--col-gap)] gap-y-14 md:mt-16 md:grid-cols-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <JournalCard post={post} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
