import { Link } from "react-router-dom";
import { ToolShell } from "@/components/ToolShell";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { tools, toolsBySlug, categories } from "@/tools/registry";
import { useFavorites, useRecent } from "@/lib/favorites";
import { Star } from "lucide-react";

function ToolCard({ slug }: { slug: string }) {
  const t = toolsBySlug[slug];
  if (!t) return null;
  return (
    <Link to={`/tools/${t.slug}`}>
      <Card className="h-full transition-colors hover:border-primary/50 hover:bg-accent/40">
        <CardHeader>
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-md bg-primary/10 text-primary">
              <t.icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <CardTitle className="truncate text-sm">{t.title}</CardTitle>
              <CardDescription className="mt-1 line-clamp-2 text-xs">
                {t.short}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>
    </Link>
  );
}

export default function Home() {
  const { favorites } = useFavorites();
  const { recent } = useRecent();

  return (
    <ToolShell
      title="UtilSmash"
      description={`${tools.length} local-first utilities. Press ⌘/Ctrl + K for the command palette.`}
    >
      <div className="space-y-8">
        {favorites.length > 0 && (
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Star className="h-3 w-3 fill-amber-300 text-amber-300" /> Favorites
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {favorites.map((s) => <ToolCard key={s} slug={s} />)}
            </div>
          </section>
        )}

        {recent.length > 0 && (
          <section>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Recent
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {recent.slice(0, 4).map((s) => <ToolCard key={s} slug={s} />)}
            </div>
          </section>
        )}

        {categories.map((cat) => {
          const items = tools.filter((t) => t.category === cat);
          if (!items.length) return null;
          return (
            <section key={cat}>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {cat}
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {items.map((t) => <ToolCard key={t.slug} slug={t.slug} />)}
              </div>
            </section>
          );
        })}
      </div>
    </ToolShell>
  );
}
