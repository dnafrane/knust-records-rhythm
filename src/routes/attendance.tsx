import { createFileRoute } from "@tanstack/react-router";
import { ModulePage } from "@/components/wcf/modules";
export const Route = createFileRoute("/attendance")({
  head: () => ({
    meta: [
      { title: "WCF KNUST · Attendance" },
      { name: "description", content: "Attendance for the WCF KNUST fellowship workspace." },
      { property: "og:title", content: "WCF KNUST · Attendance" },
      { property: "og:description", content: "Attendance for the WCF KNUST fellowship workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ModulePage module="attendance" />,
});
