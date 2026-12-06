import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/wcf/dashboard";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WCF KNUST · Overview" },
      {
        name: "description",
        content: "Your WCF KNUST fellowship at a glance: members, attendance and care.",
      },
      { property: "og:title", content: "WCF KNUST · Overview" },
      {
        property: "og:description",
        content: "Your WCF KNUST fellowship at a glance: members, attendance and care.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});
