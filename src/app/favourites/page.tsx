import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Clapperboard, Film } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { favourites } from "@/data/favourites";

export const metadata: Metadata = {
  title: "Favourites",
  description: "Movies and series that Md Anas Sabah keeps coming back to.",
  alternates: { canonical: "/favourites" },
};

export default function FavouritesPage() {
  const movies = favourites.filter((item) => item.kind === "movie");
  const series = favourites.filter((item) => item.kind === "series");
  const groups = [
    { id: "movies", label: "Movies", icon: <Film />, items: movies },
    { id: "series", label: "Series", icon: <Clapperboard />, items: series },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="container-page pb-16 pt-8">
      <PageHeader
        title="Favourites"
        description="Films and shows worth recommending - the ones I'll happily rewatch."
      />

      {groups.length === 0 ? (
        <EmptyState
          icon={<Clapperboard />}
          title="No favourites added yet."
          description="A favourites list hasn't been shared for the portfolio yet, so this page stays honestly empty rather than inventing taste. Good recommendations are always welcome."
        >
          <Link
            href="/guestbook"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Suggest something to watch
          </Link>
        </EmptyState>
      ) : (
        <div className="space-y-10">
          {groups.map((group) => (
            <section key={group.id} aria-label={group.label}>
              <div className="mb-3 flex items-center gap-2">
                <span className="text-accent [&_svg]:size-4">{group.icon}</span>
                <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
                  {group.label}
                </h2>
                <span className="font-mono text-[10.5px] text-muted-foreground">
                  {group.items.length}
                </span>
              </div>
              <ul className="grid gap-4 sm:grid-cols-3">
                {group.items.map((item) => (
                  <li key={item.slug} className="surface-card overflow-hidden">
                    <div className="relative aspect-[2/3] bg-surface-muted">
                      {item.poster ? (
                        <Image
                          src={item.poster}
                          alt={`Poster of ${item.title}`}
                          fill
                          sizes="(max-width: 640px) 100vw, 240px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="grid size-full place-items-center px-3 text-center font-mono text-sm font-semibold text-accent/70">
                          {item.title}
                        </span>
                      )}
                    </div>
                    <div className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[13px] font-semibold leading-snug tracking-tight text-foreground">
                          {item.link ? (
                            <a
                              href={item.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-accent"
                            >
                              {item.title}
                            </a>
                          ) : (
                            item.title
                          )}
                        </h3>
                        <Badge variant="muted">{item.year}</Badge>
                      </div>
                      {item.note && (
                        <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                          {item.note}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
