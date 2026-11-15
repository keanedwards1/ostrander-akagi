import Link from "next/link";
import { Photo } from "@/components/Photo";
import { Arrow } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="on-dark relative isolate flex min-h-[100svh] items-end overflow-hidden bg-basalt text-vellum">
      <div className="absolute inset-0 -z-10">
        <Photo k="fog-forest" sizes="100vw" alt="" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(18,18,18,0.85),rgba(18,18,18,0.25))]" />
      </div>
      <div className="shell pb-16 pt-40">
        <p className="label text-vellum/85">Error 404 · Sheet not found</p>
        <h1 className="display mt-5 max-w-[14ch] text-h1">Lost in the fog.</h1>
        <p className="mt-6 max-w-[40ch] text-lede text-vellum/90">
          The page you’re looking for has moved or never existed. Try the work, or start from the beginning.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/" className="btn btn-vellum">
            Back to home
            <Arrow />
          </Link>
          <Link href="/work" className="link-arrow min-h-12 text-vellum">
            See the work
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
