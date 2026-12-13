import { Link } from "@inertiajs/react";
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

export default function Dashboard() {
  return (
    <AdminLayout>
      <DataTable title="Dashboard" columns={columns} rows={websiteLinks} />
    </AdminLayout>
  );
}
