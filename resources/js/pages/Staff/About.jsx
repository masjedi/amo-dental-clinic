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

const aboutFields = [
  { name: "badge", label: "Badge", maxLength: 100 },
  { name: "title", label: "Heading", maxLength: 160 },
  { name: "description", label: "Description", type: "textarea", maxLength: 1500, fullWidth: true },
];

const dentistFields = [
  { name: "dentistRole", label: "Role label", maxLength: 100 },
  { name: "doctorName", label: "Dentist name", maxLength: 160 },
  { name: "biography", label: "Biography", type: "textarea", maxLength: 2000, fullWidth: true },
  { name: "education", label: "Degree", maxLength: 160 },
  { name: "educationSource", label: "Education details", maxLength: 600 },
  { name: "specializationLabel", label: "Specialization label", maxLength: 100 },
  { name: "specialization", label: "Specialization details", maxLength: 600 },
  { name: "membershipLabel", label: "Membership label", maxLength: 100 },
  { name: "membership", label: "Membership details", maxLength: 600 },
  { name: "experienceLabel", label: "Experience label", maxLength: 100 },
  { name: "experience", label: "Experience details", maxLength: 600 },
  { name: "portraitAlt", label: "Portrait alt text", maxLength: 200, fullWidth: true },
];

function AboutEditor({ section, draft, revision, media, onClose }) {
  const form = useForm({ ...draft, revision });
  const upload = useForm({ image: null });
  const [language, setLanguage] = useState("en");
  const editProfile = section === "profile";
  const busy = form.processing || upload.processing;
  const portrait = editProfile && media.find((image) => image.id === form.data.portrait_id);
  const fields = (editProfile ? dentistFields : aboutFields).map((field) => ({
    ...field,
    name: `copy.${language}.${field.name}`,
    dir: language === "en" ? "ltr" : "rtl",
  }));

  if (editProfile) {
    fields.unshift({
      name: "portrait_id",
      label: "Portrait",
      type: "select",
      placeholder: "Select an image",
      options: media.map((image) => ({ value: image.id, label: image.name })),
      fullWidth: true,
    });
  }

  return (
    <Dialog title={editProfile ? "Edit Dentist Profile" : "Edit About"} busy={busy} onClose={onClose}>
      {editProfile && (
        <EditorImageUpload
          upload={upload}
          action="/admin/about/portrait"
          imageKey="portraitImageId"
          label="photo"
          disabled={busy}
          onSelected={(imageId) => {
            form.setData("portrait_id", imageId);
            form.clearErrors("portrait_id", "image");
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
        onSubmit={() => form.put("/admin/about", { preserveScroll: true, onSuccess: onClose })}
        actions={(
          <>
            <button type="button" className={button} disabled={busy} onClick={onClose}>Cancel</button>
            <button className={primaryButton} disabled={busy}>{form.processing ? "Saving…" : "Save draft"}</button>
          </>
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ContentLanguageTabs language={language} onChange={setLanguage} disabled={busy} />
          {portrait && <img src={portrait.url} alt={form.data.copy[language].portraitAlt ?? ""} className="h-14 w-20 rounded object-cover" />}
        </div>
        <FormErrorList errors={form.errors} />
      </FormBuilder>
    </Dialog>
  );
}

export default function About({ draft, revision, publishedRevision, media }) {
  const [section, setSection] = useState(null);
  const publish = useForm({});
  const portrait = media.find((image) => image.id === draft.portrait_id);

  const rows = [
    { id: "about", name: "About", title: draft.copy.en.title },
    { id: "profile", name: "Dentist Profile", title: draft.copy.en.doctorName, portrait },
  ];
  const columns = [
    { key: "name", label: "Section" },
    { key: "title", label: "English title" },
    {
      key: "portrait",
      label: "Portrait",
      render: (row) => row.portrait && <img src={row.portrait.url} alt="" className="h-10 w-16 rounded object-cover" />,
    },
    {
      key: "edit",
      label: "Actions",
      align: "end",
      render: (row) => (
        <button
          type="button"
          className={iconButton}
          aria-label={`Edit ${row.name}`}
          title={`Edit ${row.name}`}
          disabled={publish.processing}
          onClick={() => setSection(row.id)}
        >
          <Pencil className="size-4" aria-hidden="true" />
        </button>
      ),
    },
  ];

  return (
    <AdminLayout>
      <FormErrorList errors={publish.errors} />
      <DataTable
        title="About & Dentist Profile"
        columns={columns}
        rows={rows}
        actions={(
          <>
            <a href="/admin/about/preview#about" className={button}>
              <Eye className="size-4" aria-hidden="true" /> Preview draft
            </a>
            <button
              type="button"
              className={primaryButton}
              disabled={publish.processing || revision === publishedRevision}
              onClick={() => {
                publish.transform(() => ({ revision }));
                publish.post("/admin/about/publish", { preserveScroll: true });
              }}
            >
              {publish.processing ? "Publishing…" : "Publish"}
            </button>
          </>
        )}
      />
      {section && (
        <AboutEditor
          section={section}
          draft={draft}
          revision={revision}
          media={media}
          onClose={() => setSection(null)}
        />
      )}
    </AdminLayout>
  );
}
