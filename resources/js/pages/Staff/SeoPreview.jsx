import AdminLayout from "../../components/admin/AdminLayout";
import ContentLanguageTabs from "../../components/admin/ContentLanguageTabs";
import { border, button, surface } from "../../components/admin/styles";

export default function SeoPreview({ seo }) {
  const language = seo.language ?? "en";
  const { title, description } = seo.copy[language];
  const dir = language === "en" ? "ltr" : "rtl";
  const previewPath = "/admin/seo/preview";
  const domain = new URL(seo.urls[language]).host;

  return (
    <AdminLayout>
      <section className={surface} aria-labelledby="seo-preview-title">
        <header className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5 ${border}`}>
          <h1 id="seo-preview-title" className="text-lg font-medium">SEO & Social Sharing Draft Preview</h1>
          <a href="/admin/seo" className={button}>Back to the editor</a>
        </header>
        <div className="space-y-5 p-4 sm:p-5">
          <ContentLanguageTabs
            language={language}
            onChange={(locale) => {
              if (locale !== language) {
                window.location.assign(locale === "en" ? previewPath : `${previewPath}?lang=${locale}`);
              }
            }}
          />
          <div>
            <h2 className="mb-2 text-sm font-medium">Browser Title</h2>
            <p dir={dir} lang={language} className={`w-fit max-w-full break-words rounded-md border px-4 py-2 text-sm font-normal ${border}`}>
              {title}
            </p>
          </div>
          <div>
            <h2 className="mb-2 text-sm font-medium">Sample Sharing Card</h2>
            <figure className={`max-w-lg overflow-hidden rounded-lg border ${border}`}>
              <img src={seo.image} alt="" className="aspect-[1.91/1] w-full object-cover" />
              <figcaption className={`space-y-1 border-t p-4 text-sm font-normal ${border}`}>
                <p className="break-all text-xs text-slate-500 dark:text-slate-400">{domain}</p>
                <div dir={dir} lang={language} className="space-y-1 break-words">
                  <p>{title}</p>
                  <p className="text-slate-600 dark:text-slate-300">{description}</p>
                </div>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    </AdminLayout>
  );
}
