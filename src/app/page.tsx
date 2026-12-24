import { Site } from "@/components/Site";
import { loadPublicSite } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Page() {
  const site = await loadPublicSite();
  return <Site initial={site} />;
}
