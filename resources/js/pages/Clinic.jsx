import { useCallback, useEffect } from "react";
import App from "../../../src/App.jsx";

const previewTitles = { gallery: "Gallery", hero: "Hero", about: "About", services: "Services", contact: "Contact & Map", branding: "Branding & Footer" };

export default function Clinic({
  page, slug, galleryContent, galleryPreview, hero, about, serviceCatalog, googleReviews, contact, branding, seo,
  heroPreview, aboutPreview, servicesPreview, contactPreview, brandingPreview,
}) {
  const previewSection = [
    [galleryPreview, "gallery"], [heroPreview, "hero"], [aboutPreview, "about"], [servicesPreview, "services"], [contactPreview, "contact"],
    [brandingPreview, "branding"],
  ].find(([active]) => active)?.[1];

  const updateSeo = useCallback((language) => {
    if (!seo) return;

    const { title, description } = seo.copy[language];
    const canonical = seo.urls[language];
    document.title = title;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonical);

    const tags = {
      'meta[name="description"]': description,
      'meta[property="og:title"]': title,
      'meta[property="og:description"]': description,
      'meta[property="og:url"]': canonical,
      'meta[name="twitter:title"]': title,
      'meta[name="twitter:description"]': description,
    };
    for (const [selector, content] of Object.entries(tags)) {
      document.querySelector(selector)?.setAttribute("content", content);
    }

    const url = new URL(window.location.href);
    if (language === "en") url.searchParams.delete("lang");
    else url.searchParams.set("lang", language);
    if (url.href !== window.location.href) {
      window.history.replaceState(window.history.state, "", url);
    }
  }, [seo]);

  useEffect(() => {
    if (previewSection && !["hero", "branding"].includes(previewSection)) {
      document.getElementById(previewSection)?.scrollIntoView();
    }
  }, [previewSection]);

  return (
    <>
      {previewSection && (
        <aside
          dir="ltr"
          className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-[var(--navy)] px-4 py-3 text-sm font-semibold text-white ${
            previewSection !== "hero" ? "fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-[70] sm:bottom-0" : ""
          }`}
        >
          <span>{previewTitles[previewSection]} draft preview</span>
          {brandingPreview && (
            <a href="#site-footer" className="rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">
              Jump to footer
            </a>
          )}
          <a href={`/admin/${previewSection}`} className="rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">
            Back to the editor
          </a>
        </aside>
      )}
      <App
        page={page}
        slug={slug}
        galleryContent={galleryContent}
        servicesPreview={servicesPreview}
        hero={hero}
        about={about}
        serviceCatalog={serviceCatalog}
        googleReviews={googleReviews}
        contact={contact}
        branding={branding}
        initialLanguage={seo?.language}
        onLanguageChange={updateSeo}
      />
    </>
  );
}
