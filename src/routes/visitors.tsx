import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/wcf/modules";
export const Route = createFileRoute("/visitors")({
  head: () => ({
    meta: [
      { title: "WCF KNUST · Visitors" },
      { name: "description", content: "Visitors for the WCF KNUST fellowship workspace." },
      { property: "og:title", content: "WCF KNUST · Visitors" },
      { property: "og:description", content: "Visitors for the WCF KNUST fellowship workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ModulePage module="visitors" />,
});
