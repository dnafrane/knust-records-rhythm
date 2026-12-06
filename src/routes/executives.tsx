import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/wcf/modules";
export const Route = createFileRoute("/executives")({
  head: () => ({
    meta: [
      { title: "WCF KNUST · Executives" },
      { name: "description", content: "Executives for the WCF KNUST fellowship workspace." },
      { property: "og:title", content: "WCF KNUST · Executives" },
      { property: "og:description", content: "Executives for the WCF KNUST fellowship workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ModulePage module="executives" />,
});
