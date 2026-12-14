import { useForm } from "@inertiajs/react";
import { Eye, Pencil } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import ContentLanguageTabs from "../../components/admin/ContentLanguageTabs";
import DataTable from "../../components/admin/DataTable";
import Dialog from "../../components/admin/Dialog";
import EditorImageUpload from "../../components/admin/EditorImageUpload";
import FormBuilder from "../../components/admin/FormBuilder";
import FormErrorList from "../../components/admin/FormErrorList";
import { button, iconButton, primaryButton } from "../../components/admin/styles";

const editorPath = "/admin/seo";
const contentTitle = "Homepage Title & Description";
const imageTitle = "Sharing Image";

function SeoEditor({ section, draft, revision, media, onClose }) {
  const form = useForm({ ...draft, revision });
  const upload = useForm({ image: null });
  const [language, setLanguage] = useState("en");
  const editImage = section === "image";
  const image = editImage && media.find(({ id }) => id === form.data.image_id);
  const busy = form.processing || upload.processing;
  const dir = language === "en" ? "ltr" : "rtl";
  const fields = editImage ? [{
    name: "image_id",
    label: "Sharing image from Media Library",
    type: "select",
    options: media.map(({ id, name }) => ({ value: id, label: name })),
    required: true,
  }] : [
    { name: `copy.${language}.title`, label: "Page title", dir, maxLength: 160, required: true },
    { name: `copy.${language}.description`, label: "Description", type: "textarea", dir, maxLength: 500, required: true },
  ];

  return (
    <Dialog title={`Edit ${editImage ? imageTitle : contentTitle}`} busy={busy} onClose={onClose}>
      {editImage && (
        <EditorImageUpload
          upload={upload}
          action={`${editorPath}/image`}
          imageKey="seoImageId"
          label="sharing image"
          disabled={busy}
          onSelected={(id) => {
            form.setData("image_id", id);
            form.clearErrors("image_id", "image");
          }}
        />
      )}
      <FormBuilder
        fields={fields}
        data={form.data}
        onChange={form.setData}
        errors={form.errors}
        disabled={busy}
        onSubmit={() => form.put(editorPath, { preserveScroll: true, onSuccess: onClose })}
        actions={(
          <>
            <button type="button" className={button} disabled={busy} onClick={onClose}>Cancel</button>
            <button className={primaryButton} disabled={busy}>{form.processing ? "Saving…" : "Save draft"}</button>
          </>
        )}
      >
        {editImage ? image && (
          <img src={image.url} alt={image.name} className="h-24 w-40 object-contain" />
        ) : (
          <ContentLanguageTabs language={language} onChange={setLanguage} disabled={busy} />
        )}
        <FormErrorList errors={form.errors} />
      </FormBuilder>
    </Dialog>
  );
}

export default function Seo({ draft, revision, publishedRevision, media }) {
  const [section, setSection] = useState(null);
  const publish = useForm({});
  const image = media.find(({ id }) => id === draft.image_id);
  const rows = [
    { id: "content", title: contentTitle, value: draft.copy.en.title },
    { id: "image", title: imageTitle, value: image?.name, image },
  ];
  const columns = [
    { key: "title", label: "Setting" },
    {
      key: "value", label: "Draft value",
      render: ({ value, image }) => image ? (
        <span className="flex items-center gap-3">
          <img src={image.url} alt="" className="h-10 w-16 shrink-0 object-contain" /> {value}
        </span>
      ) : value,
    },
    {
      key: "actions", label: "Actions", align: "end",
      render: ({ id, title }) => (
        <button
          type="button"
          className={iconButton}
          aria-label={`Edit ${title}`}
          title={`Edit ${title}`}
          disabled={publish.processing}
          onClick={() => setSection(id)}
        >
          <Pencil className="size-4" aria-hidden="true" />
        </button>
      ),
    },
  ];

  return (
    <AdminLayout>
      <FormErrorList errors={publish.errors} />
      <p className="mb-4 text-sm">Other pages use their published titles and introductions. Treatment pages use the treatment name, summary and photo.</p>
      <DataTable
        title="SEO & Social Sharing"
        columns={columns}
        rows={rows}
        actions={(
          <>
            <a href={`${editorPath}/preview`} className={button}>
              <Eye className="size-4" aria-hidden="true" /> Preview draft
            </a>
            <button
              type="button"
              className={primaryButton}
              disabled={publish.processing || revision === publishedRevision}
              onClick={() => {
                publish.transform(() => ({ revision }));
                publish.post(`${editorPath}/publish`, { preserveScroll: true });
              }}
            >
              {publish.processing ? "Publishing…" : "Publish"}
            </button>
          </>
        )}
      />
      {section && <SeoEditor section={section} draft={draft} revision={revision} media={media} onClose={() => setSection(null)} />}
    </AdminLayout>
  );
}
