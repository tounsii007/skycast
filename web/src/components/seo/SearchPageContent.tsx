import { redirect } from "next/navigation";
import { resolveCityLoose } from "@/lib/db/seo";
import { cityPath } from "@/lib/seo/place-format";
import { searchAliasSlug } from "@/lib/seo/search-aliases";
import { slugify } from "@/lib/slug";
import { localePath } from "@/lib/seo-url";
import { SearchView } from "./SearchView";

export async function SearchPageContent({ query, lang }: { query: string; lang: string }) {
  const slug = searchAliasSlug(query);
  const match = query && slug ? await resolveCityLoose([slug]) : null;
  if (match) redirect(localePath(cityPath(match.city), lang));
  const popular = (await Promise.all(["London", "Paris", "New York City", "Tokyo", "Berlin", "Madrid", "Rome", "Sydney"].map(async name => {
    const place = await resolveCityLoose([slugify(name)]);
    return place ? { name, href: cityPath(place.city) } : null;
  }))).filter((p): p is { name: string; href: string } => p !== null);
  return <SearchView query={query} popular={popular} />;
}
