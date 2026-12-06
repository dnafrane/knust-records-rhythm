import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/wcf/modules";
export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "WCF KNUST · Notifications" },
      { name: "description", content: "Notifications for the WCF KNUST fellowship workspace." },
      { property: "og:title", content: "WCF KNUST · Notifications" },
      {
        property: "og:description",
        content: "Notifications for the WCF KNUST fellowship workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ModulePage module="notifications" />,
});
