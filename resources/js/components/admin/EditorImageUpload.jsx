import { useState } from "react";
import FormBuilder from "./FormBuilder";
import { button } from "./styles";

export default function EditorImageUpload({ upload, action, imageKey, onSelected, disabled, label = "image" }) {
  const [completedUploads, setCompletedUploads] = useState(0);

  return (
    <div className="mb-4 space-y-2 border-b border-slate-200 pb-4 dark:border-white/12">
      <FormBuilder
        key={completedUploads}
        fields={[{
          name: "image",
          label: `New ${label} (JPG, PNG, or WebP, up to 5 MB)`,
          type: "file",
          accept: "image/jpeg,image/png,image/webp",
          required: true,
        }]}
        data={upload.data}
        errors={upload.errors}
        onChange={upload.setData}
        disabled={disabled}
        onSubmit={() => upload.post(action, {
          preserveScroll: true,
          preserveState: true,
          onSuccess: (page) => {
            const imageId = page.flash?.[imageKey];
            if (!imageId) return;

            onSelected(imageId);
            upload.reset();
            setCompletedUploads((count) => count + 1);
          },
        })}
        actions={(
          <button className={button} disabled={disabled || !upload.data.image}>
            {upload.processing ? "Uploading…" : `Upload ${label}`}
          </button>
        )}
      />
      {completedUploads > 0 && (
        <p role="status" className="text-sm text-emerald-800 dark:text-emerald-200">
          Image selected. Save draft to use it.
        </p>
      )}
    </div>
  );
}
