import { useForm } from "@inertiajs/react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import ContentLanguageTabs from "../../components/admin/ContentLanguageTabs";
import { contentLanguages } from "../../components/admin/contentLanguages";
import DataTable from "../../components/admin/DataTable";
import Dialog from "../../components/admin/Dialog";
import EditorImageUpload from "../../components/admin/EditorImageUpload";
import FormBuilder from "../../components/admin/FormBuilder";
import FormErrorList from "../../components/admin/FormErrorList";
import { button, iconButton, primaryButton } from "../../components/admin/styles";

const editorPath = "/admin/branding";
const settings = {
  identity: {
    title: "Clinic Identity",
    fields: [
      { name: "wordmark", label: "Name beside the logo", maxLength: 80, required: true },
      { name: "tagline", label: "Tagline", maxLength: 120 },
      { name: "clinicName", label: "Full clinic name for the copyright line", maxLength: 160, required: true, fullWidth: true },
    ],
  },
  logo_id: { title: "Logo", imageLabel: "logo" },
  favicon_id: { title: "Favicon", imageLabel: "favicon" },
  navigation: {
    title: "Navigation Labels",
    fields: [
      { name: "nav.home", label: "Home label" },
      { name: "nav.about", label: "About label" },
      { name: "nav.services", label: "Services label" },
      { name: "nav.gallery", label: "Gallery label" },
      { name: "nav.contact", label: "Contact label" },
    ].map((field) => ({ ...field, maxLength: 60, required: true })),
  },
  footer: {
    title: "Footer Text",
    fields: [
      { name: "navigationHeading", label: "Navigation heading", maxLength: 80, required: true },
      { name: "contactHeading", label: "Contact heading", maxLength: 80, required: true },
      { name: "footerText", label: "Description", type: "textarea", maxLength: 1500, fullWidth: true },
      { name: "copyright", label: "Copyright notice", maxLength: 240, fullWidth: true },
    ],
  },
};

function BrandingEditor({ section, draft, revision, media, onClose }) {
  const form = useForm({ ...draft, revision });
  const upload = useForm({ image: null });
  const [language, setLanguage] = useState("en");
  const { title, imageLabel, fields: localizedFields } = settings[section];
  const busy = upload.processing || form.processing;
  const image = imageLabel && media.find(({ id }) => id === form.data[section]);
  const fields = imageLabel ? [{
    name: section,
    label: `${title} from Media Library`,
    type: "select",
    options: media.map(({ id, name }) => ({ value: id, label: name })),
    required: true,
    fullWidth: true,
  }] : localizedFields.map((field) => ({
    ...field,
    name: `copy.${language}.${field.name}`,
    dir: language === "en" ? "ltr" : "rtl",
  }));

  return (
    <Dialog title={`Edit ${title}`} busy={busy} onClose={onClose}>
      {imageLabel && (
        <EditorImageUpload
          upload={upload}
          action={`${editorPath}/image`}
          imageKey="brandingImageId"
          label={imageLabel}
          disabled={busy}
          onSelected={(id) => {
            form.setData(section, id);
            form.clearErrors(section, "image");
          }}
        />
      )}
      <FormBuilder
        columns={2}
        fields={fields}
        data={form.data}
        onChange={form.setData}
        errors={form.errors}
        disabled={busy}
        onSubmit={() => form.put(editorPath, { preserveScroll: true, onSuccess: onClose })}
        actions={<DraftActions busy={busy} onClose={onClose} />}
      >
        {image
          ? <img src={image.url} alt={image.name} className="h-16 w-20 object-contain" />
          : !imageLabel && <ContentLanguageTabs language={language} onChange={setLanguage} disabled={busy} />}
        <FormErrorList errors={form.errors} />
      </FormBuilder>
    </Dialog>
  );
}

function DraftActions({ busy, onClose }) {
  return (
    <>
      <button type="button" className={button} disabled={busy} onClick={onClose}>Cancel</button>
      <button className={primaryButton} disabled={busy}>{busy ? "Saving…" : "Save draft"}</button>
    </>
  );
}

function FooterLinkEditor({ draft, revision, index, onClose }) {
  const [language, setLanguage] = useState("en");
  const [newLink] = useState(() => index === draft.links.length ? {
    id: crypto.randomUUID(),
    url: "",
    labels: Object.fromEntries(Object.keys(contentLanguages).map((key) => [key, ""])),
  } : null);
  const form = useForm({
    ...draft,
    revision,
    links: newLink ? [...draft.links, newLink] : draft.links,
  });
  const link = `links.${index}`;

  return (
    <Dialog title={newLink ? "Add Footer Link" : "Edit Footer Link"} busy={form.processing} onClose={onClose}>
      <FormBuilder
        fields={[
          { name: `${link}.url`, label: "URL or section anchor", dir: "ltr", required: true, maxLength: 2048 },
          { name: `${link}.labels.${language}`, label: "Link label", dir: language === "en" ? "ltr" : "rtl", required: true, maxLength: 100 },
        ]}
        data={form.data}
        onChange={form.setData}
        errors={form.errors}
        disabled={form.processing}
        onSubmit={() => form.put(editorPath, { preserveScroll: true, onSuccess: onClose })}
        actions={<DraftActions busy={form.processing} onClose={onClose} />}
      >
        <ContentLanguageTabs language={language} onChange={setLanguage} disabled={form.processing} />
        <FormErrorList errors={form.errors} />
      </FormBuilder>
    </Dialog>
  );
}

function RemoveFooterLink({ draft, revision, link, onClose }) {
  const form = useForm({
    ...draft,
    revision,
    links: draft.links.filter(({ id }) => id !== link.id),
  });

  return (
    <Dialog title="Delete Footer Link" busy={form.processing} onClose={onClose}>
      <p className="mb-4 text-sm font-normal">{link.labels.en}</p>
      <FormErrorList errors={form.errors} />
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className={button} disabled={form.processing} onClick={onClose}>Cancel</button>
        <button
          type="button"
          className={primaryButton}
          disabled={form.processing}
          onClick={() => form.put(editorPath, { preserveScroll: true, onSuccess: onClose })}
        >
          {form.processing ? "Deleting…" : "Delete from draft"}
        </button>
      </div>
    </Dialog>
  );
}

function RowAction({ icon, label, disabled, onClick }) {
  const Icon = icon;

  return (
    <button type="button" className={iconButton} aria-label={label} title={label} disabled={disabled} onClick={onClick}>
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}

export default function Branding({ draft, revision, publishedRevision, media }) {
  const [editor, setEditor] = useState(null);
  const [linkIndex, setLinkIndex] = useState(null);
  const [removal, setRemoval] = useState(null);
  const publish = useForm({});
  const busy = publish.processing;
  const copy = draft.copy.en;
  const values = {
    identity: copy.clinicName,
    navigation: Object.values(copy.nav).join(" · "),
    footer: copy.copyright || copy.navigationHeading,
  };
  const rows = Object.entries(settings).map(([id, { title, imageLabel }]) => ({
    id,
    title,
    value: values[id],
    image: imageLabel ? media.find((image) => image.id === draft[id]) : null,
  }));
  const settingsColumns = [
    { key: "title", label: "Setting" },
    {
      key: "value",
      label: "Draft value",
      render: ({ image, value }) => image ? (
        <span className="flex items-center gap-3">
          <img src={image.url} alt="" className="h-9 w-10 shrink-0 object-contain" /> {image.name}
        </span>
      ) : value,
    },
    {
      key: "actions", label: "Actions", align: "end",
      render: ({ id, title }) => <RowAction icon={Pencil} label={`Edit ${title}`} disabled={busy} onClick={() => setEditor(id)} />,
    },
  ];
  const linkColumns = [
    { key: "title", label: "Label", render: ({ labels }) => labels.en },
    { key: "url", label: "Destination", render: ({ url }) => <span className="block max-w-lg break-all">{url}</span> },
    {
      key: "actions", label: "Actions", align: "end",
      render: (link, index) => (
        <div className="flex justify-end gap-1">
          <RowAction icon={Pencil} label={`Edit ${link.labels.en}`} disabled={busy} onClick={() => setLinkIndex(index)} />
          <RowAction icon={Trash2} label={`Delete ${link.labels.en}`} disabled={busy} onClick={() => setRemoval(link)} />
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      <FormErrorList errors={publish.errors} />
      <DataTable
        title="Branding & Footer"
        columns={settingsColumns}
        rows={rows}
        actions={(
          <>
            <a href={`${editorPath}/preview`} className={button}>
              <Eye className="size-4" aria-hidden="true" /> Preview draft
            </a>
            <button
              type="button"
              className={primaryButton}
              disabled={busy || revision === publishedRevision}
              onClick={() => {
                publish.transform(() => ({ revision }));
                publish.post(`${editorPath}/publish`, { preserveScroll: true });
              }}
            >
              {busy ? "Publishing…" : "Publish"}
            </button>
          </>
        )}
      />
      <DataTable
        title="Footer Links"
        columns={linkColumns}
        rows={draft.links}
        emptyMessage="No footer links."
        actions={(
          <button type="button" className={button} disabled={busy} onClick={() => setLinkIndex(draft.links.length)}>
            <Plus className="size-4" aria-hidden="true" /> Add link
          </button>
        )}
      />
      {editor && <BrandingEditor section={editor} draft={draft} revision={revision} media={media} onClose={() => setEditor(null)} />}
      {linkIndex !== null && <FooterLinkEditor draft={draft} revision={revision} index={linkIndex} onClose={() => setLinkIndex(null)} />}
      {removal && <RemoveFooterLink draft={draft} revision={revision} link={removal} onClose={() => setRemoval(null)} />}
    </AdminLayout>
  );
}
