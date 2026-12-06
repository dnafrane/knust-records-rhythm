import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/wcf/modules";
export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "WCF KNUST · Settings" },
      { name: "description", content: "Settings for the WCF KNUST fellowship workspace." },
      { property: "og:title", content: "WCF KNUST · Settings" },
      { property: "og:description", content: "Settings for the WCF KNUST fellowship workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ModulePage module="settings" />,
});
