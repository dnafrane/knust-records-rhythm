import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/wcf/modules";
export const Route = createFileRoute("/inactive")({
  head: () => ({
    meta: [
      { title: "WCF KNUST · Inactive members" },
      { name: "description", content: "Inactive members for the WCF KNUST fellowship workspace." },
      { property: "og:title", content: "WCF KNUST · Inactive members" },
      {
        property: "og:description",
        content: "Inactive members for the WCF KNUST fellowship workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ModulePage module="inactive" />,
});
