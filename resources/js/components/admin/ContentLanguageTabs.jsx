import { contentLanguages } from "./contentLanguages";
import { button, primaryButton } from "./styles";

export default function ContentLanguageTabs({ language, onChange, disabled }) {
  return (
    <div role="group" aria-label="Editing language" className="flex flex-wrap gap-2">
      {Object.entries(contentLanguages).map(([code, label]) => (
        <button
          key={code}
          type="button"
          aria-pressed={code === language}
          className={code === language ? primaryButton : button}
          onClick={() => onChange(code)}
          disabled={disabled}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
