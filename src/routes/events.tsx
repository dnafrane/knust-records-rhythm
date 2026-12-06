import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/wcf/modules";
export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "WCF KNUST · Events" },
      { name: "description", content: "Events for the WCF KNUST fellowship workspace." },
      { property: "og:title", content: "WCF KNUST · Events" },
      { property: "og:description", content: "Events for the WCF KNUST fellowship workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ModulePage module="events" />,
});
