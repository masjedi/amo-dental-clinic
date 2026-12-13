import { useForm } from "@inertiajs/react";
import { Moon, Sun } from "lucide-react";
import clinicLogo from "../../../../src/assets/logo/sharifi_symbol.svg";
import { useClinicTheme } from "../../../../src/useClinicTheme";
import FormBuilder from "../../components/admin/FormBuilder";
import { border, iconButton, primaryButton, surface } from "../../components/admin/styles";

const fields = [
  { name: "email", label: "Email address", type: "email", autoComplete: "username", required: true },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password", required: true },
];

export default function Login() {
  const form = useForm({ email: "", password: "" });
  const [darkMode, setDarkMode] = useClinicTheme();
  const ThemeIcon = darkMode ? Sun : Moon;
  const themeAction = darkMode ? "Switch to light mode" : "Switch to dark mode";

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10 text-slate-900 dark:text-white">
      <section className={`w-full max-w-sm ${surface}`} aria-labelledby="staff-login-title">
        <header className={`flex items-center justify-between border-b p-5 ${border}`}>
          <div className="flex items-center gap-3">
            <img src={clinicLogo} alt="" className="size-8" />
            <h1 id="staff-login-title" className="text-lg font-medium">Staff sign-in</h1>
          </div>
          <button type="button" className={iconButton} aria-label={themeAction} title={themeAction} onClick={() => setDarkMode((value) => !value)}>
            <ThemeIcon className="size-[18px]" aria-hidden="true" />
          </button>
        </header>
        <div className="p-5">
          <FormBuilder
            fields={fields}
            data={form.data}
            errors={form.errors}
            disabled={form.processing}
            onChange={form.setData}
            onSubmit={() => form.post("/admin/login", { onError: () => form.reset("password") })}
            actions={<button className={primaryButton} disabled={form.processing}>{form.processing ? "Signing in…" : "Sign in"}</button>}
          />
        </div>
      </section>
    </main>
  );
}
