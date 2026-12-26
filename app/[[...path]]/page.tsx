import { notFound } from "next/navigation";
import { load } from "../store";
import SiteView from "../view";
export const dynamic = "force-dynamic";
export default async function Home({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path = [] } = await params;
  const { site } = await load();
  const items = site.items.filter((x) => x.live);
  if (
    path.length > 1 ||
    (path.length && !items.some((x) => x.slug === path[0]))
  )
    notFound();
  return (
    <SiteView
      site={{
        items,
        links: site.links,
        banner: site.banner,
        color: site.color,
      }}
      slug={path[0]}
    />
  );
}
