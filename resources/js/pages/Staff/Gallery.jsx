import { useForm } from "@inertiajs/react";
import { ArrowUp, ArrowDown, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import ContentLanguageTabs from "../../components/admin/ContentLanguageTabs";
import DataTable from "../../components/admin/DataTable";
import Dialog from "../../components/admin/Dialog";
import FormBuilder from "../../components/admin/FormBuilder";
import FormErrorList from "../../components/admin/FormErrorList";
import { button, iconButton, primaryButton } from "../../components/admin/styles";

const categories = { clinic: "Clinic", team: "Team", equipment: "Equipment", education: "Dental education" };

function GalleryEditor({ editor, media, onSave, onClose, errors, busy }) {
  const [language, setLanguage] = useState("en");
  const form = useForm(editor.data);
  const dir = language === "en" ? "ltr" : "rtl";
  const heading = editor.index == null;
  const image = media.find((item) => item.id === form.data.image_id);
  const fields = heading ? [
    { name: "copy." + language + ".title", dir, label: "Page title", maxLength: 160 },
    { name: "copy." + language + ".description", dir, label: "Introduction", type: "textarea", maxLength: 600 },
  ] : [
    { name: "image_id", label: "Media Library", type: "select", placeholder: "Select a photo",
      options: media.map(({ id, name }) => ({ value: id, label: name })) },
    { name: "category", label: "Category", type: "select",
      options: Object.entries(categories).map(([value, label]) => ({ value, label })) },
    { name: "captions." + language, dir, label: "Descriptive caption", maxLength: 200 },
  ];

  return (
    <Dialog title={heading ? "Gallery heading" : "Gallery photo"} onClose={onClose} busy={busy}>
      <FormBuilder fields={fields} data={form.data} onChange={form.setData} errors={errors}
        errorPrefix={heading ? "" : "photos." + editor.index + "."}
        disabled={busy} onSubmit={() => onSave(form.data)}
        actions={<><button type="button" className={button} onClick={onClose}>Cancel</button>
          <button className={primaryButton}>Save draft</button></>}>
        <ContentLanguageTabs language={language} onChange={setLanguage} disabled={busy} />
        {!heading && <p className="text-sm">Upload new photos in the Media Library first. Use each image once and provide captions in all three languages. Only publish photos you have permission to share.</p>}
        {image && <img className="h-40 w-full rounded-lg object-contain" src={image.url} alt="" />}
        <FormErrorList errors={errors} />
      </FormBuilder>
    </Dialog>
  );
}

export default function Gallery({ draft, revision, publishedRevision, media }) {
  const [editor, setEditor] = useState(null);
  const save = useForm({});
  const publish = useForm({});
  const busy = save.processing || publish.processing;
  const photos = draft.photos;

  function open(data, index) {
    save.clearErrors();
    setEditor({ data, index, revision });
  }

  function update(next) {
    save.transform(() => ({ ...draft, ...next, revision: editor?.revision ?? revision }));
    save.put("/admin/gallery", { preserveScroll: true, onSuccess: () => setEditor(null) });
  }

  function replace(index, value) {
    const next = [...photos];
    next[index] = value;
    update({ photos: next });
  }

  function move(index, step) {
    const next = [...photos];
    next.splice(index + step, 0, ...next.splice(index, 1));
    update({ photos: next });
  }

  const columns = [
    { key: "photo", label: "Photo", render: (photo) =>
      <img className="h-14 w-20 rounded object-cover" src={media.find((item) => item.id === photo.image_id)?.url} alt="" /> },
    { key: "caption", label: "Caption", render: (photo) => photo.captions.en },
    { key: "category", label: "Category", render: (photo) => categories[photo.category] },
    { key: "visible", label: "Draft visibility", render: (photo) => photo.visible ? "Visible" : "Hidden" },
    { key: "actions", label: "Actions", align: "end", render: (photo, index) => (
      <div className="flex justify-end">
        {[
          [Pencil, "Edit", () => open(photo, index)],
          [ArrowUp, "Move up", () => move(index, -1), index === 0],
          [ArrowDown, "Move down", () => move(index, 1), index === photos.length - 1],
          [photo.visible ? EyeOff : Eye, photo.visible ? "Hide" : "Show", () => replace(index, { ...photo, visible: !photo.visible })],
          [Trash2, "Remove", () => {
            if (window.confirm("Remove this photo from the gallery draft? The Media Library will keep the original.")) {
              update({ photos: photos.filter((item) => item.id !== photo.id) });
            }
          }],
        ].map(([icon, label, onClick, disabled]) => {
          const Icon = icon;
          return (
            <button key={label} title={label} aria-label={label + " " + photo.captions.en} className={iconButton}
              onClick={onClick} disabled={busy || disabled}><Icon size={16} /></button>
          );
        })}
      </div>
    ) },
  ];

  return (
    <AdminLayout>
      {!editor && <FormErrorList errors={{ ...save.errors, ...publish.errors }} />}
      <DataTable title="Gallery" columns={columns} rows={photos} emptyMessage="No photos in this draft." actions={<>
        <button className={button} disabled={busy} onClick={() => open({ copy: draft.copy })}>Heading &amp; intro</button>
        <a href="/admin/gallery/preview" className={button}><Eye size={16} /> Preview draft</a>
        <button className={button} disabled={busy || revision === publishedRevision} onClick={() => {
          publish.transform(() => ({ revision }));
          publish.post("/admin/gallery/publish", { preserveScroll: true });
        }}>Publish</button>
        <button className={primaryButton} disabled={busy} onClick={() => open({
          id: crypto.randomUUID(), image_id: null, category: "clinic", visible: true, captions: { en: "", fa: "", ps: "" },
        }, photos.length)}><Plus size={16} /> Add photo</button>
      </>} />
      {editor && <GalleryEditor editor={editor} media={media} errors={save.errors} busy={busy}
        onClose={() => setEditor(null)} onSave={(data) => editor.index == null ? update(data) : replace(editor.index, data)} />}
    </AdminLayout>
  );
}
