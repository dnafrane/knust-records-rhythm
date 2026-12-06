import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/wcf/modules";
export const Route = createFileRoute("/recovery")({
  head: () => ({
    meta: [
      { title: "WCF KNUST · Deleted records" },
      { name: "description", content: "Deleted records for the WCF KNUST fellowship workspace." },
      { property: "og:title", content: "WCF KNUST · Deleted records" },
      {
        property: "og:description",
        content: "Deleted records for the WCF KNUST fellowship workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ModulePage module="recovery" />,
});
