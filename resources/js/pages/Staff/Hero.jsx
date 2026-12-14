import { useForm } from "@inertiajs/react";
import { ArrowDown, ArrowUp, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import ContentLanguageTabs from "../../components/admin/ContentLanguageTabs";
import { contentLanguages } from "../../components/admin/contentLanguages";
import DataTable from "../../components/admin/DataTable";
import Dialog from "../../components/admin/Dialog";
import FormBuilder from "../../components/admin/FormBuilder";
import FormErrorList from "../../components/admin/FormErrorList";
import { button, iconButton, primaryButton } from "../../components/admin/styles";

const headingFields = [
  { name: "badge", label: "Badge", maxLength: 100 },
  { name: "primaryAction", label: "Consultation button", maxLength: 60 },
  { name: "secondaryAction", label: "Services button", maxLength: 60 },
  { name: "featuredLabel", label: "Our Approach label", maxLength: 60 },
  { name: "featuredTitle", label: "Our Approach heading", maxLength: 120 },
  { name: "homeSummary", label: "Homepage summary (optional, 90 characters)", type: "textarea", maxLength: 90, fullWidth: true },
  { name: "featuredText", label: "About page description", type: "textarea", maxLength: 500, fullWidth: true },
  ...[1, 2, 3].flatMap((number) => [
    { name: `stats.${number - 1}.value`, label: `Highlight ${number} value (use {count} for visible treatments)`, maxLength: 30 },
    { name: `stats.${number - 1}.label`, label: `Highlight ${number} label`, maxLength: 100 },
  ]),
];

const slideFields = [
  { name: "title", label: "Title", maxLength: 160 },
  { name: "alt", label: "Image alt text", maxLength: 200 },
  { name: "subtitle", label: "Description", type: "textarea", maxLength: 600, fullWidth: true },
];

function RowAction({ label, icon, onClick, disabled, danger }) {
  const Icon = icon;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`${iconButton} ${danger ? "hover:text-red-700 dark:hover:text-red-300" : ""}`}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}

function HeroEditor({ editor, media, busy, errors, onSave, onClose }) {
  const form = useForm(editor.data);
  const [language, setLanguage] = useState("en");
  const dir = language === "en" ? "ltr" : "rtl";
  const editSlide = editor.kind === "slide";
  const preview = editSlide && media.find((image) => image.id === (
    form.data.copy[language].image_id ?? form.data.image_id
  ));
  const editingFields = (editSlide ? slideFields : headingFields).map((field) => ({
    ...field,
    name: `copy.${language}.${field.name}`,
    dir,
  }));

  if (editSlide) {
    const options = media.map((image) => ({ value: image.id, label: image.name }));
    editingFields.unshift(
      { name: "image_id", label: "Shared image", type: "select", placeholder: "Select an image", options },
      { name: `copy.${language}.image_id`, label: "Image for this language", type: "select", placeholder: "Use shared image", options },
    );
  }

  return (
    <Dialog title={editor.title} onClose={onClose} busy={busy}>
      <FormBuilder
        columns={2}
        fields={editingFields}
        data={form.data}
        onChange={form.setData}
        onSubmit={() => onSave(form.data)}
        errors={errors}
        errorPrefix={editSlide ? `slides.${editor.index}.` : ""}
        disabled={busy}
        actions={(
          <>
            <button type="button" className={button} onClick={onClose} disabled={busy}>Cancel</button>
            <button className={primaryButton} disabled={busy}>{busy ? "Saving…" : "Save draft"}</button>
          </>
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ContentLanguageTabs language={language} onChange={setLanguage} disabled={busy} />
          {preview && <img src={preview.url} alt={form.data.copy[language].alt ?? ""} className="h-12 w-20 rounded object-cover" />}
        </div>
        <FormErrorList errors={errors} />
      </FormBuilder>
    </Dialog>
  );
}

function emptySlide(media) {
  return {
    id: crypto.randomUUID(),
    image_id: media[0]?.id ?? null,
    copy: Object.fromEntries(Object.keys(contentLanguages).map((language) => [
      language, { title: "", subtitle: "", alt: "", image_id: null },
    ])),
  };
}

export default function Hero({ draft, revision, publishedRevision, media }) {
  const [editor, setEditor] = useState(null);
  const [removal, setRemoval] = useState(null);
  const save = useForm({});
  const publish = useForm({});
  const busy = save.processing || publish.processing;
  const images = new Map(media.map((image) => [image.id, image]));

  function saveDraft(nextDraft, expectedRevision = revision) {
    save.transform(() => ({ ...nextDraft, revision: expectedRevision }));
    save.put("/admin/hero", {
      preserveScroll: true,
      onSuccess: () => {
        setEditor(null);
        setRemoval(null);
      },
    });
  }

  function editSlide(slide, index) {
    save.clearErrors();
    setEditor({ kind: "slide", title: slide ? "Edit slide" : "Add slide", revision, index, data: slide ?? emptySlide(media) });
  }

  function onSave(data) {
    if (editor.kind === "copy") {
      saveDraft({ ...draft, copy: data.copy }, editor.revision);
      return;
    }

    const slides = [...draft.slides];
    slides[editor.index] = data;
    saveDraft({ ...draft, slides }, editor.revision);
  }

  function moveSlide(index, step) {
    const slides = [...draft.slides];
    const target = index + step;
    [slides[index], slides[target]] = [slides[target], slides[index]];
    saveDraft({ ...draft, slides });
  }

  const columns = [
    { key: "position", label: "Position", render: (_slide, index) => index + 1 },
    {
      key: "image",
      label: "Image",
      render: (slide) => {
        const image = images.get(slide.copy.en.image_id ?? slide.image_id);
        return image && <img src={image.url} alt="" loading="lazy" className="h-10 w-16 rounded object-cover" />;
      },
    },
    { key: "title", label: "Title", render: (slide) => slide.copy.en.title },
    {
      key: "actions",
      label: "Actions",
      align: "end",
      render: (slide, index) => (
        <div className="flex items-center justify-end gap-0.5 whitespace-nowrap">
          <RowAction label={`Edit slide ${index + 1}`} icon={Pencil} onClick={() => editSlide(slide, index)} disabled={busy} />
          <RowAction label={`Move slide ${index + 1} up`} icon={ArrowUp} onClick={() => moveSlide(index, -1)} disabled={busy || index === 0} />
          <RowAction label={`Move slide ${index + 1} down`} icon={ArrowDown} onClick={() => moveSlide(index, 1)} disabled={busy || index === draft.slides.length - 1} />
          <RowAction
            label={`Remove slide ${index + 1}`}
            icon={Trash2}
            onClick={() => {
              save.clearErrors();
              setRemoval({ index, revision });
            }}
            disabled={busy || draft.slides.length === 1}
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
        title="Hero Slides"
        columns={columns}
        rows={draft.slides}
        actions={(
          <>
            <button
              type="button"
              className={button}
              onClick={() => {
                save.clearErrors();
                setEditor({ kind: "copy", title: "Section copy", revision, data: { copy: draft.copy } });
              }}
              disabled={busy}
            >
              Section copy
            </button>
            <a href="/admin/hero/preview" className={button}>
              <Eye className="size-4" aria-hidden="true" /> Preview draft
            </a>
            <button
              type="button"
              className={button}
              disabled={busy || revision === publishedRevision}
              onClick={() => {
                publish.transform(() => ({ revision }));
                publish.post("/admin/hero/publish", { preserveScroll: true });
              }}
            >
              {publish.processing ? "Publishing…" : "Publish"}
            </button>
            <button
              type="button"
              className={primaryButton}
              onClick={() => editSlide(null, draft.slides.length)}
              disabled={busy || draft.slides.length >= 8}
            >
              <Plus className="size-4" aria-hidden="true" /> Add slide
            </button>
          </>
        )}
      />

      {editor && <HeroEditor editor={editor} media={media} busy={busy} errors={save.errors} onSave={onSave} onClose={() => setEditor(null)} />}

      {removal && (
        <Dialog title="Remove slide" onClose={() => setRemoval(null)} busy={busy}>
          <FormErrorList errors={save.errors} />
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className={button} onClick={() => setRemoval(null)} disabled={busy}>Cancel</button>
            <button
              type="button"
              className={primaryButton}
              onClick={() => saveDraft({
                ...draft,
                slides: draft.slides.filter((_, index) => index !== removal.index),
              }, removal.revision)}
              disabled={busy}
            >
              Remove from draft
            </button>
          </div>
        </Dialog>
      )}
    </AdminLayout>
  );
}
