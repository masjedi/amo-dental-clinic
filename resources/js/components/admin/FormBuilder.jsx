import { useId } from "react";

const fieldClass = "block min-h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm font-normal text-slate-900 outline-none focus:border-[#5651a2] focus:ring-1 focus:ring-[#5651a2] aria-invalid:border-red-600 dark:border-white/20 dark:text-slate-100 dark:focus:border-[#6fd3c1] dark:focus:ring-[#6fd3c1] dark:aria-invalid:border-red-400";

function Field({ field, data, onChange, error, formId }) {
  const {
    name, label, type = "text", options, placeholder, fullWidth, dir, autoComplete, required, accept, maxLength, min, max, step,
  } = field;
  const id = `${formId}-${name}`;
  const value = name.split(".").reduce((current, key) => current?.[key], data) ?? "";
  const props = {
    id,
    name,
    dir,
    required,
    maxLength,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
    className: dir === "rtl" ? `${fieldClass} font-[Vazirmatn]` : fieldClass,
  };

  let control;
  if (type === "select") {
    control = (
      <select {...props} value={value} onChange={(event) => onChange(name, event.target.value || null)}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    );
  } else if (type === "textarea") {
    control = <textarea {...props} value={value} rows={3} onChange={(event) => onChange(name, event.target.value)} />;
  } else if (type === "file") {
    control = (
      <input
        {...props}
        type="file"
        accept={accept}
        onChange={(event) => onChange(name, event.target.files[0] ?? null)}
        className={`${fieldClass} file:me-3 file:border-0 file:border-e file:border-slate-300 file:bg-transparent file:pe-3 file:font-normal file:text-inherit dark:file:border-white/20`}
      />
    );
  } else {
    control = (
      <input
        {...props}
        type={type}
        autoComplete={autoComplete}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
      />
    );
  }

  return (
    <div className={fullWidth ? "min-w-0 sm:col-span-2" : "min-w-0"}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-normal text-slate-700 dark:text-slate-200">{label}</label>
      {control}
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-red-700 dark:text-red-300">{error}</p>}
    </div>
  );
}

export default function FormBuilder({
  fields, data, onChange, onSubmit, errors = {}, errorPrefix = "", actions, children, columns = 1, disabled = false,
}) {
  const formId = useId();

  return (
    <form className="space-y-4" onSubmit={(event) => {
      event.preventDefault();
      onSubmit();
    }}>
      {children}
      <fieldset disabled={disabled} className={`grid grid-cols-1 gap-4 ${columns === 2 ? "sm:grid-cols-2" : ""}`}>
        {fields.map((field) => (
          <Field
            key={field.name}
            field={field}
            data={data}
            onChange={onChange}
            error={errors[`${errorPrefix}${field.name}`]}
            formId={formId}
          />
        ))}
      </fieldset>
      {actions && <div className="flex flex-wrap justify-end gap-2 pt-1">{actions}</div>}
    </form>
  );
}
