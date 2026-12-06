import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/wcf/modules";
export const Route = createFileRoute("/audit")({
  head: () => ({
    meta: [
      { title: "WCF KNUST · Activity log" },
      { name: "description", content: "Activity log for the WCF KNUST fellowship workspace." },
      { property: "og:title", content: "WCF KNUST · Activity log" },
      {
        property: "og:description",
        content: "Activity log for the WCF KNUST fellowship workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ModulePage module="audit" />,
});
