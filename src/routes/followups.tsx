import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/wcf/modules";
export const Route = createFileRoute("/followups")({
  head: () => ({
    meta: [
      { title: "WCF KNUST · Follow-ups" },
      { name: "description", content: "Follow-ups for the WCF KNUST fellowship workspace." },
      { property: "og:title", content: "WCF KNUST · Follow-ups" },
      { property: "og:description", content: "Follow-ups for the WCF KNUST fellowship workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ModulePage module="followups" />,
});
