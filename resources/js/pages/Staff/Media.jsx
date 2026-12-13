import { useForm } from "@inertiajs/react";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import DataTable from "../../components/admin/DataTable";
import Dialog from "../../components/admin/Dialog";
import FormBuilder from "../../components/admin/FormBuilder";
import { button, iconButton, primaryButton } from "../../components/admin/styles";

const uploadFields = [
  { name: "image", label: "Image (JPG, PNG, or WebP, up to 5 MB)", type: "file", accept: "image/jpeg,image/png,image/webp", required: true },
];

const imageColumns = [
  {
    key: "image",
    label: "Image",
    render: (image) => <img src={image.url} alt="" loading="lazy" className="h-10 w-16 rounded object-cover" />,
  },
  { key: "name", label: "File name" },
  {
    key: "published",
    label: "Access",
    render: (image) => <span className="whitespace-nowrap">{image.published ? "Public" : "Staff only"}</span>,
  },
];

export default function Media({ media }) {
  const [open, setOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const form = useForm({ image: null });
  const removal = useForm({});

  function openUpload() {
    form.reset();
    form.clearErrors();
    setOpen(true);
  }

  const columns = [
    ...imageColumns,
    {
      key: "actions",
      label: "Actions",
      align: "end",
      render: (image) => (
        <div className="flex items-center justify-end gap-0.5">
          <a href={image.url} target="_blank" rel="noreferrer" className={iconButton} aria-label={`Open image ${image.name}`} title="Open image">
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            className={`${iconButton} hover:text-red-700 dark:hover:text-red-300`}
            aria-label={`Delete image ${image.name}`}
            title="Delete image"
            onClick={() => {
              removal.clearErrors();
              setPendingDelete(image);
            }}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      <DataTable
        title="Media Library"
        columns={columns}
        rows={media}
        emptyMessage="No images have been added."
        actions={(
          <button type="button" onClick={openUpload} className={primaryButton}>
            <Plus className="size-4" aria-hidden="true" /> Upload image
          </button>
        )}
      />

      {open && (
        <Dialog title="Upload image" onClose={() => setOpen(false)} busy={form.processing}>
          <FormBuilder
            fields={uploadFields}
            data={form.data}
            onChange={form.setData}
            errors={form.errors}
            disabled={form.processing}
            onSubmit={() => form.post("/admin/media", {
              preserveScroll: true,
              onSuccess: () => setOpen(false),
            })}
            actions={(
              <>
                <button type="button" className={button} onClick={() => setOpen(false)} disabled={form.processing}>Cancel</button>
                <button className={primaryButton} disabled={form.processing || !form.data.image}>
                  {form.processing ? "Uploading…" : "Upload"}
                </button>
              </>
            )}
          />
        </Dialog>
      )}

      {pendingDelete && (
        <Dialog title="Delete image" onClose={() => setPendingDelete(null)} busy={removal.processing}>
          <p className="break-words text-sm font-normal">{pendingDelete.name}</p>
          {removal.errors.image && (
            <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">{removal.errors.image}</p>
          )}
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button type="button" className={button} onClick={() => setPendingDelete(null)} disabled={removal.processing}>
              Cancel
            </button>
            <button
              type="button"
              className={primaryButton}
              disabled={removal.processing}
              onClick={() => removal.delete(`/admin/media/${pendingDelete.id}`, {
                preserveScroll: true,
                onSuccess: () => setPendingDelete(null),
              })}
            >
              {removal.processing ? "Deleting…" : "Delete"}
            </button>
          </div>
        </Dialog>
      )}
    </AdminLayout>
  );
}
