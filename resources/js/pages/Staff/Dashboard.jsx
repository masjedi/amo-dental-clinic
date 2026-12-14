import { Link, usePoll } from "@inertiajs/react";
import { ChevronRight } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import DataTable from "../../components/admin/DataTable";
import { websiteLinks } from "../../components/admin/navigation";
import { iconButton } from "../../components/admin/styles";

const columns = [
  {
    key: "section",
    label: "Section",
    render: (item) => (
      <span className="inline-flex items-center gap-3">
        <item.Icon className="size-[17px] text-[#5651a2] dark:text-[#6fd3c1]" aria-hidden="true" />
        {item.label}
        {item.pending > 0 && (
          <Link
            href={item.href + "?status=pending"}
            className="rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-800 hover:underline dark:bg-amber-300/10 dark:text-amber-200"
          >
            {item.pending} pending
          </Link>
        )}
      </span>
    ),
  },
  {
    key: "open",
    label: "Open",
    align: "end",
    render: ({ label, href }) => (
      <Link href={href} className={iconButton} title={`Open ${label}`} aria-label={`Open ${label}`}>
        <ChevronRight className="size-[17px]" aria-hidden="true" />
      </Link>
    ),
  },
];

export default function Dashboard({ pendingGoogleReviews }) {
  usePoll(30000, { only: ["pendingGoogleReviews"] }, {
    autoStart: pendingGoogleReviews != null, background: "pause", mode: "rest",
  });
  const rows = websiteLinks.map((item) => item.id === "google-reviews"
    ? { ...item, pending: pendingGoogleReviews }
    : item);

  return (
    <AdminLayout>
      <DataTable title="Dashboard" columns={columns} rows={rows} />
    </AdminLayout>
  );
}
