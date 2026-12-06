import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/wcf/modules";
export const Route = createFileRoute("/members")({
  head: () => ({
    meta: [
      { title: "WCF KNUST · Members" },
      { name: "description", content: "Members for the WCF KNUST fellowship workspace." },
      { property: "og:title", content: "WCF KNUST · Members" },
      { property: "og:description", content: "Members for the WCF KNUST fellowship workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ModulePage module="members" />,
});
