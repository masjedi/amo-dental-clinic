import { Link, useForm } from "@inertiajs/react";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import DataTable from "../../components/admin/DataTable";
import Dialog from "../../components/admin/Dialog";
import FormErrorList from "../../components/admin/FormErrorList";
import { websiteLinks } from "../../components/admin/navigation";
import { button, iconButton, primaryButton } from "../../components/admin/styles";

const labels = Object.fromEntries(websiteLinks.map(({ id, label }) => [id, label]));
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kabul",
});

export default function History({ history, sections }) {
  const [selection, setSelection] = useState(null);
  const restore = useForm({});

  function restoreDraft() {
    restore.transform(() => ({ revision: selection.current.revision }));
    restore.post(`/admin/history/${selection.entry.id}/restore`);
  }

  const columns = [
    { key: "section", label: "Section", render: (entry) => labels[entry.section] },
    { key: "revision", label: "Revision" },
    {
      key: "event",
      label: "Action",
      render: (entry) => {
        if (entry.event === "restore") return `Draft restored from revision ${entry.source_revision}`;
        return entry.event === "baseline" ? "Imported" : "Published";
      },
    },
    { key: "actor_name", label: "Staff member", render: (entry) => entry.actor_name ?? "—" },
    {
      key: "recorded_at",
      label: "Time (Kabul)",
      render: (entry) => entry.recorded_at ? dateFormat.format(new Date(entry.recorded_at)) : "—",
    },
    {
      key: "restore",
      label: "Restore",
      align: "end",
      render: (entry) => {
        if (entry.event === "restore") return null;
        const current = sections[entry.section];
        if (entry.revision === current.revision) return "Current";
        const label = `Restore ${labels[entry.section]} revision ${entry.revision} as draft`;
        return (
          <button
            type="button"
            className={iconButton}
            aria-label={label}
            title={label}
            onClick={() => {
              restore.clearErrors();
              setSelection({ entry, current });
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
          </button>
        );
      },
    },
  ];

  return (
    <AdminLayout>
      <DataTable
        title="Publication History"
        columns={columns}
        rows={history.data}
        actions={(
          <>
            {history.prev_page_url && <Link className={button} href={history.prev_page_url}>Newer</Link>}
            {history.next_page_url && <Link className={button} href={history.next_page_url}>Older</Link>}
          </>
        )}
      />
      {selection && (
        <Dialog title="Restore as draft" onClose={() => setSelection(null)} busy={restore.processing}>
          <p className="mb-4 text-sm font-normal">
            Restore revision {selection.entry.revision} of {labels[selection.entry.section]}?
            {selection.current.revision !== selection.current.published_revision && " This will replace your unpublished changes."}
            {" "}The website will stay unchanged until you publish.
          </p>
          <FormErrorList errors={restore.errors} />
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className={button} onClick={() => setSelection(null)} disabled={restore.processing}>Cancel</button>
            <button type="button" className={primaryButton} onClick={restoreDraft} disabled={restore.processing}>
              {restore.processing ? "Restoring…" : "Restore as draft"}
            </button>
          </div>
        </Dialog>
      )}
    </AdminLayout>
  );
}
