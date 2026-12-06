import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/wcf/modules";
export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "WCF KNUST · Reports" },
      { name: "description", content: "Reports for the WCF KNUST fellowship workspace." },
      { property: "og:title", content: "WCF KNUST · Reports" },
      { property: "og:description", content: "Reports for the WCF KNUST fellowship workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ModulePage module="reports" />,
});
