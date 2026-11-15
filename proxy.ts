import { NextResponse, type NextRequest } from "next/server";
import { posts } from "@/content/journal";
import { projects } from "@/content/projects";

/**
 * With Cache Components the prerendered shell streams with a 200 before the
 * page can call notFound(), which crawlers may treat as a "soft 404".
 * Checking slugs here, before streaming starts, returns a true 404.
 */
const known: Record<string, Set<string>> = {
  work: new Set(projects.map((p) => p.slug)),
  journal: new Set(posts.map((p) => p.slug)),
};

export function proxy(request: NextRequest) {
  const [, section, slug, extra] = request.nextUrl.pathname.split("/");
  const valid = known[section];
  if (valid && slug && (extra !== undefined || !valid.has(slug))) {
    return NextResponse.rewrite(new URL("/_fogline-not-found", request.url), { status: 404 });
  }
}

export const config = {
  matcher: ["/work/:slug+", "/journal/:slug+"],
};
