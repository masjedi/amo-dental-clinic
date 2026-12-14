import { useForm } from "@inertiajs/react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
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

const sectionFields = [
  { name: "badge", label: "Badge", maxLength: 100 },
  { name: "title", label: "Heading", maxLength: 160 },
  { name: "description", label: "Introduction", type: "textarea", maxLength: 1000, fullWidth: true },
  { name: "featuredText", label: "Featured card text", type: "textarea", maxLength: 600, fullWidth: true },
];

const treatmentFields = [
  { name: "title", label: "Treatment title", maxLength: 160 },
  { name: "eyebrow", label: "Short label", maxLength: 100 },
  { name: "summary", label: "Description", type: "textarea", maxLength: 1000, fullWidth: true },
  ...[0, 1, 2].map((index) => ({ name: `highlights.${index}`, label: `Highlight ${index + 1}`, maxLength: 160 })),
  { name: "alt", label: "Image alt text", maxLength: 200 },
  ...Object.entries({
    benefits: "Benefits", suitability: "Who it’s for", expectations: "What to expect",
    aftercare: "Aftercare", question: "Common question", answer: "Answer",
  }).map(([name, label]) => ({
    name, label: label + " (optional)", type: "textarea", fullWidth: true,
    maxLength: name === "question" ? 200 : name === "answer" ? 1200 : 1600,
  })),
];

const iconOptions = Object.entries({
  HeartPulse: "General care",
  ShieldPlus: "Restorative care",
  Smile: "Smile care",
  Wrench: "Dental instruments",
  Stethoscope: "Clinical care",
  Baby: "Children’s dentistry",
  Wand2: "Whitening",
  Droplets: "Cleaning",
  ScanLine: "Alignment",
  Gem: "Tooth gems",
  Palette: "Cosmetic dentistry",
  BadgeCheck: "Veneers",
  ShieldCheck: "Crowns",
}).map(([value, label]) => ({ value, label }));

function ServiceAction({ icon, label, disabled, onClick, danger }) {
  const Icon = icon;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`${iconButton} ${danger ? "hover:text-red-700 dark:hover:text-red-300" : ""}`}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}

function ServicesEditor({ editor, media, saving, errors, onSave, onClose }) {
  const form = useForm(editor.data);
  const upload = useForm({ image: null });
  const [language, setLanguage] = useState("en");
  const editTreatment = editor.kind === "treatment";
  const busy = saving || upload.processing;
  const image = editTreatment && media.find((item) => item.id === form.data.image_id);
  const fields = (editTreatment ? treatmentFields : sectionFields).map((field) => ({
    ...field,
    name: `copy.${language}.${field.name}`,
    dir: language === "en" ? "ltr" : "rtl",
  }));

  if (editTreatment) {
    fields.unshift(
      { name: "slug", label: "Page URL after /services/", placeholder: "teeth-whitening", required: true, maxLength: 100 },
      { name: "category", label: "Category", type: "select", options: [
        { value: "general", label: "General" }, { value: "cosmetic", label: "Cosmetic" },
        { value: "specialized", label: "Specialized" },
      ] },
      {
        name: "image_id",
        label: "Service image",
        type: "select",
        placeholder: "Select an image",
        options: media.map((item) => ({ value: item.id, label: item.name })),
        fullWidth: true,
      },
      { name: "icon", label: "Icon", type: "select", options: iconOptions },
      {
        name: "fit",
        label: "Image fit",
        type: "select",
        options: [{ value: "cover", label: "Crop to fill" }, { value: "contain", label: "Show full image" }],
      },
    );
  }

  return (
    <Dialog title={editor.title} onClose={onClose} busy={busy}>
      {editTreatment && (
        <EditorImageUpload
          upload={upload}
          action="/admin/services/image"
          imageKey="serviceImageId"
          disabled={busy}
          onSelected={(imageId) => form.setData("image_id", imageId)}
        />
      )}
      <FormBuilder
        columns={2}
        fields={fields}
        data={form.data}
        onChange={form.setData}
        errors={errors}
        errorPrefix={editTreatment ? `services.${editor.index}.` : ""}
        disabled={busy}
        onSubmit={() => onSave(form.data)}
        actions={(
          <>
            <button type="button" className={button} disabled={busy} onClick={onClose}>Cancel</button>
            <button className={primaryButton} disabled={busy}>{saving ? "Saving…" : "Save draft"}</button>
          </>
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ContentLanguageTabs language={language} onChange={setLanguage} disabled={busy} />
          {image && <img src={image.url} alt={form.data.copy[language].alt ?? ""} className="h-14 w-20 rounded object-cover" />}
        </div>
        {editTreatment && <p className="text-sm">Use lowercase letters, numbers and hyphens. Changing a published URL breaks existing links. Only publish clinical information reviewed by the dentist.</p>}
        <FormErrorList errors={errors} />
      </FormBuilder>
    </Dialog>
  );
}

function emptyTreatment() {
  return {
    id: crypto.randomUUID(),
    image_id: null,
    slug: "",
    category: "general",
    icon: "HeartPulse",
    fit: "cover",
    visible: true,
    copy: Object.fromEntries(Object.keys(contentLanguages).map((language) => [
      language, { title: "", eyebrow: "", summary: "", highlights: ["", "", ""], alt: "" },
    ])),
  };
}

export default function Services({ draft, revision, publishedRevision, media }) {
  const [editor, setEditor] = useState(null);
  const [removal, setRemoval] = useState(null);
  const save = useForm({});
  const publish = useForm({});
  const busy = save.processing || publish.processing;
  const images = new Map(media.map((image) => [image.id, image]));

  function saveDraft(nextDraft, expectedRevision = revision) {
    save.transform(() => ({ ...nextDraft, revision: expectedRevision }));
    save.put("/admin/services", {
      preserveScroll: true,
      onSuccess: () => {
        setEditor(null);
        setRemoval(null);
      },
    });
  }

  function openEditor(nextEditor) {
    save.clearErrors();
    setEditor({ ...nextEditor, revision });
  }

  function editTreatment(service, index) {
    openEditor({
      kind: "treatment",
      title: service ? "Edit service" : "Add service",
      index,
      data: service ?? emptyTreatment(),
    });
  }

  function saveEditor(data) {
    if (editor.kind === "section") {
      saveDraft({ ...draft, copy: data.copy }, editor.revision);
      return;
    }

    const services = [...draft.services];
    services[editor.index] = data;
    saveDraft({ ...draft, services }, editor.revision);
  }

  function moveService(index, step) {
    const services = [...draft.services];
    const target = index + step;
    [services[index], services[target]] = [services[target], services[index]];
    saveDraft({ ...draft, services });
  }

  function toggleVisibility(index) {
    saveDraft({
      ...draft,
      services: draft.services.map((service, i) => i === index ? { ...service, visible: !service.visible } : service),
    });
  }

  const columns = [
    { key: "position", label: "Position", render: (_service, index) => index + 1 },
    {
      key: "image",
      label: "Image",
      render: (service) => {
        const image = images.get(service.image_id);
        return image && <img src={image.url} alt="" loading="lazy" className="h-10 w-16 rounded object-cover" />;
      },
    },
    { key: "title", label: "Treatment", render: (service) => service.copy.en.title },
    { key: "visible", label: "Draft visibility", render: (service) => service.visible ? "Visible" : "Hidden" },
    {
      key: "actions",
      label: "Actions",
      align: "end",
      render: (service, index) => (
        <div className="flex items-center justify-end gap-0.5 whitespace-nowrap">
          <ServiceAction icon={Pencil} label={`Edit service ${index + 1}`} onClick={() => editTreatment(service, index)} disabled={busy} />
          <ServiceAction icon={ArrowUp} label={`Move service ${index + 1} up`} onClick={() => moveService(index, -1)} disabled={busy || index === 0} />
          <ServiceAction icon={ArrowDown} label={`Move service ${index + 1} down`} onClick={() => moveService(index, 1)} disabled={busy || index === draft.services.length - 1} />
          <ServiceAction
            icon={service.visible ? EyeOff : Eye}
            label={`${service.visible ? "Hide" : "Show"} service ${index + 1}`}
            onClick={() => toggleVisibility(index)}
            disabled={busy}
          />
          <ServiceAction
            icon={Trash2}
            label={`Delete service ${index + 1}`}
            onClick={() => {
              save.clearErrors();
              setRemoval({ service, index, revision });
            }}
            disabled={busy}
            danger
          />
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      {!editor && !removal && <FormErrorList errors={{ ...save.errors, ...publish.errors }} />}
      <DataTable
        title="Services"
        columns={columns}
        rows={draft.services}
        emptyMessage="No treatments have been added."
        actions={(
          <>
            <button type="button" className={button} disabled={busy} onClick={() => openEditor({
              kind: "section", title: "Heading and introduction", data: { copy: draft.copy },
            })}>
              Heading &amp; intro
            </button>
            <a href="/admin/services/preview#services" className={button}>
              <Eye className="size-4" aria-hidden="true" /> Preview draft
            </a>
            <button
              type="button"
              className={button}
              disabled={busy || revision === publishedRevision}
              onClick={() => {
                publish.transform(() => ({ revision }));
                publish.post("/admin/services/publish", { preserveScroll: true });
              }}
            >
              {publish.processing ? "Publishing…" : "Publish"}
            </button>
            <button type="button" className={primaryButton} disabled={busy} onClick={() => editTreatment(null, draft.services.length)}>
              <Plus className="size-4" aria-hidden="true" /> Add service
            </button>
          </>
        )}
      />
      {editor && (
        <ServicesEditor editor={editor} media={media} saving={busy} errors={save.errors} onSave={saveEditor} onClose={() => setEditor(null)} />
      )}
      {removal && (
        <Dialog title="Delete service" onClose={() => setRemoval(null)} busy={busy}>
          <p className="mb-4 text-sm font-normal">{removal.service.copy.en.title}</p>
          <FormErrorList errors={save.errors} />
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className={button} onClick={() => setRemoval(null)} disabled={busy}>Cancel</button>
            <button
              type="button"
              className={primaryButton}
              onClick={() => saveDraft({
                ...draft,
                services: draft.services.filter((_, index) => index !== removal.index),
              }, removal.revision)}
              disabled={busy}
            >
              {save.processing ? "Deleting…" : "Delete from draft"}
            </button>
          </div>
        </Dialog>
      )}
    </AdminLayout>
  );
}
