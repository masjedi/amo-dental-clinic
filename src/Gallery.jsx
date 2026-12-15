import { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowLeft, Expand, X } from "lucide-react";
import { Categories, Heading } from "./PageElements";
import ToothPhoto from "./ToothPhoto";

function GalleryTooth({ photo, caption, onOpen }) {
  return (
    <div className="gallery-tooth">
      <div className="relative">
        <ToothPhoto className={photo.category === "team" ? "portrait-photo" : "gallery-photo"}>
          <img src={photo.image} loading="lazy" alt="" />
        </ToothPhoto>
        <span className="gallery-expand" aria-hidden="true"><Expand size={18} /></span>
      </div>
      <button type="button" aria-haspopup="dialog" onClick={onOpen}>
        <span className="line-clamp-2">{caption}</span>
      </button>
    </div>
  );
}

function Viewer({ items, index, setIndex, language, ui }) {
  const dialog = useRef(null);
  const touch = useRef(null);
  const photo = items[index];
  const direction = language === "en" ? 1 : -1;
  function step(by) {
    setIndex((current) => (current + by + items.length) % items.length);
  }
  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog ref={dialog} className="photo-viewer" aria-label={ui.gallery} onCancel={() => setIndex(null)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") step(direction);
        if (event.key === "ArrowLeft") step(-direction);
      }}>
      <div className="flex h-full flex-col items-center justify-between gap-4 p-5">
        <div className="flex w-full items-center justify-between">
          <span dir="ltr" className="tabular-nums">{index + 1} / {items.length}</span>
          <button className="clinic-icon" aria-label={ui.close} onClick={() => setIndex(null)}><X /></button>
        </div>
        <img src={photo.image} className="min-h-0 w-full grow touch-pan-y object-contain" alt={photo.captions[language]}
          onTouchStart={(event) => { touch.current = event.touches[0].clientX; }}
          onTouchEnd={(event) => {
            const dx = event.changedTouches[0].clientX - touch.current;
            if (Math.abs(dx) > 55) step(-Math.sign(dx) * direction);
          }} />
        <div className="flex w-full max-w-3xl items-center justify-between gap-4">
          <button className="clinic-icon border border-white/35" disabled={items.length < 2} aria-label={ui.previousSlide}
            onClick={() => step(-1)}><ArrowLeft className="rtl:rotate-180" /></button>
          <p aria-live="polite" className="max-h-[20dvh] overflow-auto text-center">{photo.captions[language]}</p>
          <button className="clinic-icon border border-white/35" disabled={items.length < 2} aria-label={ui.nextSlide}
            onClick={() => step(1)}><ArrowRight className="rtl:rotate-180" /></button>
        </div>
      </div>
    </dialog>
  );
}

export default function Gallery({ content, language, copy, ui, href, page, portrait }) {
  const [category, setCategory] = useState("all");
  const [index, setIndex] = useState(null);
  const preview = page !== "gallery";
  const photos = content.photos;
  if (!photos.length && preview) return null;
  const items = photos.filter((photo) => category === "all" || category === photo.category);
  // Avoid repeating the profile portrait in the preview. Keep the full viewer in gallery order.
  const thumbnails = items.map((photo, position) => ({ photo, position }));
  const alternatives = portrait ? thumbnails.filter(({ photo }) => photo.image !== portrait) : thumbnails;
  const visible = preview ? (alternatives.length >= 3 ? alternatives : thumbnails).slice(0, 3) : thumbnails;
  const heading = content.copy[language];
  return (
    <section id="gallery" className={"clinic-wrap " + (preview ? "pt-14 sm:pt-20" : "pt-9 pb-16")}>
      <div className="flex flex-wrap items-end justify-between gap-4 pb-7">
        <Heading main={!preview} title={heading.title} description={page === "home" ? null : heading.description} />
        {preview && <a className="clinic-link min-h-11" href={href}>{copy.browse}<ArrowRight size={17} className="rtl:rotate-180" /></a>}
      </div>
      {!preview && <Categories items={photos} current={category} onChange={setCategory} copy={copy} />}
      {!items.length && <p className="clinic-body">{copy.noPhotos}</p>}
      <div className={preview ? "gallery-teeth" : "photo-grid mt-8"}>
        {visible.map(({ photo, position }) => preview ? (
          <GalleryTooth key={photo.id} photo={photo} caption={photo.captions[language]} onOpen={() => setIndex(position)} />
        ) : (
          <button className="group relative overflow-hidden rounded-2xl text-start" key={photo.id}
            onClick={() => setIndex(position)}>
            <img src={photo.image} loading="lazy" alt="" className={"absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105 " +
              (photo.category === "team" ? "object-top" : "")} />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-[var(--navy)]/90 to-transparent px-5 pt-16 pb-5 text-sm font-medium text-white">
              <span className="line-clamp-2">{photo.captions[language]}</span><Expand size={18} className="shrink-0" />
            </span>
          </button>
        ))}
      </div>
      {index !== null && <Viewer {...{ items, index, setIndex, language, ui }} />}
    </section>
  );
}
