import { useForm } from "@inertiajs/react";
import { Eye, Pencil } from "lucide-react";
import { useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import ContentLanguageTabs from "../../components/admin/ContentLanguageTabs";
import DataTable from "../../components/admin/DataTable";
import Dialog from "../../components/admin/Dialog";
import FormBuilder from "../../components/admin/FormBuilder";
import FormErrorList from "../../components/admin/FormErrorList";
import { button, iconButton, primaryButton } from "../../components/admin/styles";

const contactSettings = {
  hours: {
    title: "Opening Hours (Kabul time)",
    sharedFields: [
      { name: "hours.opens", label: "Opens", type: "time", required: true },
      { name: "hours.closes", label: "Closes", type: "time", required: true },
      {
        name: "hours.closedDay", label: "Closed on", type: "select", fullWidth: true, required: true,
        options: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
          .map((label, value) => ({ label, value })),
      },
    ],
  },
  details: {
    title: "Phone, WhatsApp & Email",
    sharedFields: [
      { name: "phone", label: "Phone with country code", type: "tel", dir: "ltr", maxLength: 35, required: true },
      { name: "whatsapp", label: "WhatsApp with country code", type: "tel", dir: "ltr", maxLength: 35, required: true },
      { name: "email", label: "Email address", type: "email", dir: "ltr", maxLength: 254, fullWidth: true, required: true },
    ],
  },
  map: {
    title: "Address & Map",
    sharedFields: [
      { name: "map.latitude", label: "Latitude", type: "number", min: -90, max: 90, step: "any", required: true },
      { name: "map.longitude", label: "Longitude", type: "number", min: -180, max: 180, step: "any", required: true },
    ],
    localizedFields: [
      { name: "address", label: "Street address", type: "textarea", maxLength: 500, fullWidth: true },
      { name: "mapLabel", label: "Location label", maxLength: 180 },
      { name: "mapTitle", label: "Map title", maxLength: 120 },
      { name: "mapNote", label: "Map note", type: "textarea", maxLength: 500, fullWidth: true },
    ],
  },
  copy: {
    title: "Contact Heading & Intro",
    localizedFields: [
      { name: "badge", label: "Badge", maxLength: 100 },
      { name: "title", label: "Heading", maxLength: 160 },
      { name: "description", label: "Introduction", type: "textarea", maxLength: 1000, fullWidth: true },
    ],
  },
};

function ContactEditor({ section, draft, revision, onClose }) {
  const form = useForm({ ...draft, revision });
  const [language, setLanguage] = useState("en");
  const { title, sharedFields = [], localizedFields = [] } = contactSettings[section];
  const fields = [
    ...sharedFields,
    ...localizedFields.map((field) => ({
      ...field,
      name: `copy.${language}.${field.name}`,
      dir: language === "en" ? "ltr" : "rtl",
    })),
  ];

  return (
    <Dialog title={`Edit ${title}`} busy={form.processing} onClose={onClose}>
      <FormBuilder
        columns={2}
        fields={fields}
        data={form.data}
        onChange={form.setData}
        errors={form.errors}
        disabled={form.processing}
        onSubmit={() => form.put("/admin/contact", { preserveScroll: true, onSuccess: onClose })}
        actions={(
          <>
            <button type="button" className={button} disabled={form.processing} onClick={onClose}>Cancel</button>
            <button className={primaryButton} disabled={form.processing}>{form.processing ? "Saving…" : "Save draft"}</button>
          </>
        )}
      >
        {localizedFields.length > 0 && (
          <ContentLanguageTabs language={language} onChange={setLanguage} disabled={form.processing} />
        )}
        <FormErrorList errors={form.errors} />
      </FormBuilder>
    </Dialog>
  );
}

export default function Contact({ draft, revision, publishedRevision }) {
  const [section, setSection] = useState(null);
  const publish = useForm({});
  const values = {
    hours: draft.hours.opens + " – " + draft.hours.closes,
    details: draft.email,
    map: draft.copy.en.mapLabel,
    copy: draft.copy.en.title,
  };
  const rows = Object.entries(contactSettings).map(([id, settings]) => ({
    id,
    title: settings.title,
    value: values[id],
  }));
  const columns = [
    { key: "title", label: "Settings" },
    { key: "value", label: "Draft value" },
    {
      key: "edit",
      label: "Actions",
      align: "end",
      render: (row) => (
        <button
          type="button"
          className={iconButton}
          aria-label={`Edit ${row.title}`}
          title={`Edit ${row.title}`}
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
        title="Contact & Map"
        columns={columns}
        rows={rows}
        actions={(
          <>
            <a href="/admin/contact/preview#contact" className={button}>
              <Eye className="size-4" aria-hidden="true" /> Preview draft
            </a>
            <button
              type="button"
              className={primaryButton}
              disabled={publish.processing || revision === publishedRevision}
              onClick={() => {
                publish.transform(() => ({ revision }));
                publish.post("/admin/contact/publish", { preserveScroll: true });
              }}
            >
              {publish.processing ? "Publishing…" : "Publish"}
            </button>
          </>
        )}
      />
      {section && <ContactEditor section={section} draft={draft} revision={revision} onClose={() => setSection(null)} />}
    </AdminLayout>
  );
}
