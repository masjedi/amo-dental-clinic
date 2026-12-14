import { useEffect, useMemo, useRef, useState } from "react";
import {
  Menu, X, Phone, Mail, MapPin, ChevronLeft, ChevronRight, ArrowRight, Moon, Sun,
  BadgeCheck, Building2, GraduationCap, Microscope, Languages, Clock, CalendarDays,
  ArrowUp, ArrowUpRight, Stethoscope, Users, ChevronDown, Images, Navigation, Pause, Play, Wallet, Plus, Minus, MapPinned,
} from "lucide-react";
import Dialog from "../resources/js/components/admin/Dialog";
import { Heading as SectionHeading, Navigation as PageNavigation, Breadcrumbs } from "./PageElements";
import Gallery from "./Gallery";
import { pageCopy } from "./pageCopy";
import defaults from "../database/data/clinic-pages.json";
import VisitRequest from "./VisitRequest";
import Treatments from "./Treatments";
import ToothPhoto from "./ToothPhoto";
import ToothFamily from "./ToothFamily";
import { defaultHours, describeHours } from "./visit";
import doctorImage from "./assets/images/doctor-image.png";
import symbolLogo from "./assets/logo/sharifi_symbol.svg";
import { translations } from "./translations";
import { containedServiceImage, serviceIcons } from "./servicePresentation";
import { useClinicTheme } from "./useClinicTheme";
import GoogleReviews, { WriteGoogleReview } from "./GoogleReviews";
import "./Contact.css";

const slideDuration = 5000;
const highlights = [
  { icon: Stethoscope, page: "services" },
  { icon: MapPin, page: "contact" },
  { icon: Users, page: "about" },
];

function Logo({
  compact = false,
  image = symbolLogo,
  title = "Sharifi",
  subtitle = "Dental Clinic",
  sizeClass = "h-12 w-12",
}) {
  return (
    <div className={`flex items-center gap-2 ${compact ? "" : "min-w-0"}`}>
      <div className={`flex shrink-0 items-center justify-center overflow-hidden ${sizeClass}`}>
        <img
          src={image}
          alt=""
          className="h-full w-full object-contain dark:rounded-xl dark:bg-white dark:p-1"
          draggable="false"
        />
      </div>

      {!compact && (
        <div className="min-w-0">
          <p
            className="truncate text-base font-bold tracking-[0.12em] uppercase"
          >
            {title}
          </p>
          {subtitle ? (
            <p className="truncate text-xs text-[var(--muted)]">
              {subtitle}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}

function WhatsAppIcon({
  className = "",
  bubbleColor = "currentColor",
  detailColor = bubbleColor,
}) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path
        fill={bubbleColor}
        d="M27.22 4.77A15.72 15.72 0 0 0 16.03.13C7.37.13.33 7.17.33 15.83c0 2.76.72 5.46 2.09 7.84L0 31.87l8.41-2.21a15.66 15.66 0 0 0 7.62 1.95h.01c8.66 0 15.7-7.04 15.7-15.7 0-4.19-1.63-8.13-4.52-11.14Zm-11.19 24.2h-.01a12.98 12.98 0 0 1-6.61-1.81l-.47-.28-4.99 1.31 1.33-4.87-.31-.5a13.01 13.01 0 0 1-1.99-6.99c0-7.17 5.84-13.01 13.02-13.01 3.47 0 6.73 1.35 9.18 3.82a12.93 12.93 0 0 1 3.82 9.19c0 7.17-5.84 13.01-13 13.14h.03Z"
      />
      <path
        fill={detailColor}
        d="M19.11 17.31c-.29-.15-1.71-.84-1.98-.93-.26-.1-.45-.15-.64.15-.19.29-.73.93-.89 1.12-.16.19-.33.22-.62.08-.29-.15-1.2-.44-2.28-1.41-.84-.75-1.41-1.68-1.58-1.97-.16-.29-.02-.45.12-.59.13-.13.29-.33.44-.49.15-.16.19-.27.29-.45.1-.19.05-.35-.02-.5-.08-.15-.64-1.54-.88-2.11-.23-.56-.47-.48-.64-.49h-.54c-.19 0-.5.07-.76.35-.26.29-1 1-.98 2.44.02 1.45 1.03 2.84 1.17 3.03.15.19 2.03 3.12 5.01 4.25.71.31 1.27.49 1.7.62.71.23 1.35.2 1.85.12.57-.08 1.71-.7 1.95-1.37.24-.67.24-1.25.16-1.37-.08-.12-.26-.19-.55-.34Z"
      />
    </svg>
  );
}


function displayPhoneNumber(number) {
  return number.replace(/^\+93\s?([0-9]{9})$/, "+93 $1");
}

function approachSummary(copy, ui) {
  if (copy?.homeSummary) return copy.homeSummary;
  // Older publications share their description with About. Keep custom copy when present.
  const text = copy?.featuredText;
  if (!text || text === ui.dentalExperienceText) return ui.approachSummary;
  const characters = Array.from(text);
  if (characters.length <= 90) return text;
  return characters.slice(0, 89).join("").replace(/\s+\S*$/, "") + "…";
}

const [, route, treatmentSlug] = window.location.pathname.split("/");
const standalonePage = ["services", "about", "contact", "gallery"].includes(route) ? route : "home";

export default function App({
  page = standalonePage, slug = treatmentSlug, servicesPreview, galleryContent,
  hero, about, serviceCatalog, googleReviews, contact, branding, initialLanguage, onLanguageChange }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [appointment, setAppointment] = useState(null);
  const [gallery, setGallery] = useState(false);
  const menuToggle = useRef(null);
  const contactSection = useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const home = page === "home";
  const [darkMode, setDarkMode] = useClinicTheme();
  const [language, setLanguage] = useState(() => {
    const requested = initialLanguage ?? new URLSearchParams(window.location.search).get("lang") ?? window.localStorage.getItem("language");
    return Object.hasOwn(translations, requested) ? requested : "en";
  });

  const t = translations[language] || translations.en;
  const { ui } = t;
  const copy = pageCopy[language];
  const suffix = language === "en" ? "" : "?lang=" + language;
  const servicePath = servicesPreview ? "/admin/services/preview" : "/services";
  const galleryData = galleryContent ?? {
    copy: defaults.gallery.copy,
    photos: defaults.gallery.photos.map((photo, index) => ({
      ...photo, id: photo.path, image: [t.slides[0].image, doctorImage, t.slides[1].image, t.slides[2].image][index],
    })),
  };

  const heroCopy = hero?.copy[t.meta.code];
  const slides = useMemo(
    () => hero
      ? hero.slides.map((slide) => {
          const copy = slide.copy[t.meta.code];
          return { ...copy, id: slide.id, image: copy.image ?? slide.image };
        })
      : t.slides,
    [hero, t],
  );
  const serviceCopy = serviceCatalog?.copy[t.meta.code];
  const services = useMemo(
    () => serviceCatalog
      ? serviceCatalog.services.map((service) => ({
          ...service.copy[t.meta.code],
          id: service.id,
          slug: service.slug,
          category: service.category,
          href: servicePath + "/" + service.slug + suffix,
          image: service.image,
          icon: serviceIcons[service.icon] ?? serviceIcons.HeartPulse,
          imageClassName: service.fit === "contain" ? containedServiceImage : undefined,
        }))
      : t.services.map((service, index) => {
          const preset = Object.values(defaults.treatments)[index];
          return { ...service, ...preset, id: String(index + 1), href: servicePath + "/" + preset.slug + suffix };
        }),
    [serviceCatalog, t, servicePath, suffix],
  );
  const stats = heroCopy?.stats ?? t.stats;
  const brandingCopy = branding?.copy[t.meta.code];
  const navLabels = brandingCopy?.nav;
  const hasReviews = Boolean(googleReviews?.items.length);
  const selected = services.find((service) => service.slug === slug);
  const navLinks = ["home", "about", "services", "gallery", "contact"].map((id) => {
    const fallback = t.navLinks.find((item) => item.href === "#" + id)?.name;
    const label = navLabels?.[id];
    return {
      id,
      href: (id === "home" ? "/" : id === "services" ? servicePath : "/" + id) + suffix,
      name: label ?? copy[id] ?? fallback,
    };
  });
  const currentPage = navLinks.find((item) => item.id === page);
  const cardInfo = t.cardInfo;
  const clinicName = brandingCopy?.clinicName ?? cardInfo.clinicName;
  const logo = {
    image: branding?.logo,
    title: brandingCopy?.wordmark ?? t.logo.title,
    subtitle: brandingCopy ? brandingCopy.tagline : t.logo.subtitle,
  };
  const footerText = brandingCopy ? brandingCopy.footerText : t.sections.footerText;
  const copyright = brandingCopy ? brandingCopy.copyright : t.ui.allRightsReserved;
  const footerLinks = branding?.links ?? [{
    id: "developer",
    url: "https://wa.me/93730827253",
    labels: { [t.meta.code]: t.ui.contactDeveloper },
  }];
  const aboutCopy = about?.copy[t.meta.code];
  const doctorName = aboutCopy?.doctorName ?? cardInfo.doctorName;
  const contactCopy = contact?.copy[t.meta.code];
  const whatsapp = contact?.whatsapp ?? translations.en.cardInfo.whatsapp;
  const phone = contact?.phone ?? translations.en.cardInfo.phone2;
  const email = contact?.email ?? translations.en.cardInfo.email;
  const map = contact?.map ?? { latitude: 36.7283832, longitude: 68.867589 };
  const mapTitle = contactCopy?.mapTitle ?? t.ui.locationMap;
  const mapNote = contactCopy ? contactCopy.mapNote : t.ui.mapNote;
  const mapLabel = contactCopy?.mapLabel ?? cardInfo.mapLabel;
  const mapUrl = `https://www.google.com/maps?q=${map.latitude},${map.longitude}&z=17&output=embed`;
  const whatsappLabel = displayPhoneNumber(whatsapp);
  const phoneLabel = displayPhoneNumber(phone);
  const whatsappUrl = `https://wa.me/${whatsapp.replace(/\D/g, "")}`;
  const phoneUrl = `tel:${phone.replace(/[^+0-9]/g, "")}`;

  const directions = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(map.latitude + "," + map.longitude);
  const emailUrl = "mailto:" + email;
  const hours = contact?.hours ?? defaultHours;
  const schedule = describeHours(hours, t.meta.code);
  const primary = heroCopy?.primaryAction ?? ui.bookConsultation;
  const activeSlide = slides[currentSlide % slides.length];
  const autoplay = home && pageVisible && slides.length > 1 && !paused && appointment === null;

  function requestVisit(id = selected?.id ?? "") {
    setMobileOpen(false);
    setAppointment(id);
  }

  function moveSlide(step) {
    setCurrentSlide((index) => (index + step + slides.length) % slides.length);
  }

  useEffect(() => {
    const section = contactSection.current;
    if (!section || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Animate once on entry. Content stays visible even without observer support.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("contact-visible");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -48px" });
    section.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [page]);

  useEffect(() => {
    if (!home) return;
    const updateVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, [home]);

  useEffect(() => {
    if (!autoplay) return;
    // Restart the countdown and its progress ring together after navigation.
    const timer = window.setTimeout(() => setCurrentSlide((currentSlide + 1) % slides.length), slideDuration);
    return () => window.clearTimeout(timer);
  }, [autoplay, currentSlide, slides.length, gallery, language]);

  useEffect(() => {
    document.documentElement.lang = t.meta.code;
    document.documentElement.dir = t.meta.dir;
    document.body.dir = t.meta.dir;
    window.localStorage.setItem("language", language);
    if (onLanguageChange) {
      onLanguageChange(t.meta.code);
    } else {
      const url = new URL(window.location.href);
      if (language === "en") url.searchParams.delete("lang");
      else url.searchParams.set("lang", language);
      window.history.replaceState(window.history.state, "", url);
    }
  }, [language, onLanguageChange, t.meta.code, t.meta.dir]);

  useEffect(() => {
    function followLegacyLink() {
      const match = services.find((item) => window.location.hash === "#treatment-" + item.id);
      if (match) window.location.replace(match.href);
    }
    followLegacyLink();
    window.addEventListener("hashchange", followLegacyLink);
    return () => window.removeEventListener("hashchange", followLegacyLink);
  }, [services]);

  const navigation = { links: navLinks, page, services, copy, ui, onNavigate: () => setMobileOpen(false) };
  const slideControls = slides.length > 1 && (
    <div className="slide-controls">
      <button className="clinic-icon" onClick={() => moveSlide(-1)} aria-label={ui.previousSlide}>
        <ChevronLeft size={19} className="rtl:rotate-180" />
      </button>
      <span dir="ltr" className="slide-count" aria-live={autoplay ? "off" : "polite"}>
        <strong>{currentSlide + 1}</strong> / {slides.length}
      </span>
      <button className="clinic-icon" onClick={() => moveSlide(1)} aria-label={ui.nextSlide}>
        <ChevronRight size={19} className="rtl:rotate-180" />
      </button>
      <button className="clinic-icon slide-timer" onClick={() => setPaused((value) => !value)}
        aria-label={paused ? ui.playSlides : ui.pauseSlides} title={paused ? ui.playSlides : ui.pauseSlides}>
        <svg key={`${currentSlide}-${gallery}-${language}`} viewBox="0 0 40 40" aria-hidden="true" fill="none" strokeWidth="2">
          <circle cx="20" cy="20" r="18" stroke="var(--line)" />
          {autoplay && <circle cx="20" cy="20" r="18" stroke="var(--accent)" strokeLinecap="round"
            pathLength="1" className="slide-progress" style={{ animationDuration: slideDuration + "ms" }} />}
        </svg>
        {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
      </button>
    </div>
  );

  return (
    <div className="clinic min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[80] focus:bg-white focus:p-3 focus:text-[var(--navy)]">{ui.skip}</a>
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--surface)]"
        onKeyDown={(event) => {
          if (mobileOpen && event.key === "Escape") {
            setMobileOpen(false);
            menuToggle.current?.focus();
          }
        }}>
        <div className="clinic-wrap flex min-h-16 items-center justify-between gap-1 py-2 lg:min-h-[76px] lg:gap-3">
          <a href={"/" + suffix} aria-label={clinicName} className="min-w-0" onClick={() => setMobileOpen(false)}>
            <Logo {...logo} sizeClass="size-9 shrink-0 sm:size-12" />
          </a>
          <nav aria-label={ui.navigation} className="hidden items-center gap-4 lg:flex xl:gap-7"><PageNavigation {...navigation} /></nav>
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            <label className="relative flex min-h-11 items-center gap-1 rounded-lg px-1.5 text-sm font-semibold focus-within:ring-2 focus-within:ring-[var(--accent)]">
              <Languages size={17} className="hidden sm:block" />
              <span aria-hidden="true">{t.meta.shortLabel}</span><ChevronDown size={14} />
              <select className="absolute inset-0 w-full cursor-pointer opacity-0" aria-label={ui.language} value={t.meta.code}
                onChange={(event) => { setLanguage(event.target.value); setMobileOpen(false); }}>
                {Object.values(translations).map(({ meta }) => <option key={meta.code} lang={meta.code} value={meta.code}>{meta.label}</option>)}
              </select>
            </label>
            <button className="clinic-icon" onClick={() => setDarkMode(!darkMode)} aria-label={ui.toggleTheme} aria-pressed={darkMode}>
              {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <div className="hidden sm:block">
              <button className="clinic-primary" onClick={() => requestVisit()}><CalendarDays size={17} />{primary}</button>
            </div>
            <div className="lg:hidden">
              <button className="clinic-icon" ref={menuToggle} onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={ui.toggleMenu} aria-expanded={mobileOpen} aria-controls="mobile-navigation">
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>
        <nav id="mobile-navigation" aria-label={ui.navigation} hidden={!mobileOpen}
          className="max-h-[70dvh] overflow-y-auto border-t border-[var(--line)] px-5 py-3 lg:hidden">
          {mobileOpen && <PageNavigation {...navigation} mobile />}
          <a className="clinic-nav-link" href={phoneUrl}><Phone size={16} /><bdi dir="ltr">{phoneLabel}</bdi></a>
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        {!home && <Breadcrumbs home={navLinks[0]} page={currentPage} detail={selected?.title} />}
        {home && <section id="home" className="clinic-hero">
          <div className="clinic-wrap">
            <div className="hero-layout">
              <div className="hero-copy">
                <p className="clinic-label hero-location"><MapPin size={16} />{heroCopy?.badge ?? t.sections.heroBadge}</p>
                {/* Stack the slides so changes never move the visit buttons. */}
                <div className="grid items-center" aria-live={autoplay ? "off" : "polite"} aria-atomic="true">
                  {slides.map((slide, index) => {
                    const active = slide === activeSlide;
                    const Title = active ? "h1" : "p";
                    return (
                      <div key={slide.id ?? index} className={"col-start-1 row-start-1 " + (active ? "" : "invisible")} aria-hidden={!active}>
                        <Title className="page-title hero-title">{slide.title}</Title>
                        <p className="clinic-body mt-5 max-w-lg sm:text-lg">{slide.subtitle}</p>
                      </div>
                    );
                  })}
                </div>
                <div className="hero-actions mt-7 flex flex-wrap gap-3">
                  <button className="clinic-primary max-sm:grow" onClick={() => requestVisit()}>
                    <CalendarDays size={18} />{primary}
                  </button>
                  <a className="clinic-secondary max-sm:grow" href={servicePath + suffix}>
                    {heroCopy?.secondaryAction ?? ui.exploreServices}<ArrowRight size={17} className="rtl:rotate-180" />
                  </a>
                </div>
                <div className="hero-contact hidden flex-wrap items-center sm:flex">
                  <a className="clinic-link" href={phoneUrl}><Phone size={16} /><bdi dir="ltr">{phoneLabel}</bdi></a>
                  <a className="clinic-link" href={whatsappUrl} target="_blank" rel="noreferrer">
                    <WhatsAppIcon className="size-[18px]" />{ui.whatsapp}
                  </a>
                </div>
              </div>
              <div className="hero-frame">
                <svg className="hero-flourish" viewBox="0 0 620 590" fill="none" aria-hidden="true">
                  <g stroke="currentColor" strokeWidth="1.2" opacity=".42">
                    <path d="M-8 190C-52 402 140 651 460 530C592 480 684 335 621 195" />
                    <path d="M31 298C-16 517 168 613 416 568C554 543 641 405 625 301" />
                  </g>
                  <g fill="var(--accent)">
                    <path d="M20 14q2 20 20 22q-18 2-20 22q-2-20-20-22q18-2 20-22Z" />
                    <path d="M-5 53q1 10 10 11q-9 1-10 11q-1-10-10-11q9-1 10-11Z" />
                    <path d="M567 435q2 17 17 19q-15 2-17 19q-2-17-17-19q15-2 17-19Z" />
                  </g>
                </svg>
                <ToothPhoto className="hero-photo">
                  <img key={activeSlide.id ?? currentSlide} src={activeSlide.image} fetchPriority="high"
                    alt={activeSlide.alt === activeSlide.title ? "" : activeSlide.alt ?? ""} />
                </ToothPhoto>
                <div className="hero-controls">
                  <button className="clinic-icon" onClick={() => setGallery(true)} aria-label={ui.gallery} title={ui.gallery}>
                    <Images size={19} />
                  </button>
                  {slideControls}
                </div>
              </div>
            </div>
            <ul className="clinic-stats">
              {stats.map((item, index) => {
                if (!services.length && item.value.includes("{count}")) return null;
                const { icon: Icon, page } = highlights[index];
                const destination = navLinks.find((link) => link.id === page);
                return (
                  <li key={index}>
                    <a className="clinic-highlight" href={destination.href}>
                      <span className="highlight-icon"><Icon size={26} strokeWidth={1.65} aria-hidden="true" /></span>
                      <span className="min-w-0">
                        <strong>{item.value.replaceAll("{count}", String(services.length))}</strong>
                        <span className="highlight-label">{item.label}</span>
                      </span>
                      <ArrowUpRight size={18} className="highlight-arrow rtl:-rotate-90" aria-hidden="true" />
                      <span className="sr-only">{destination.name}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>}
        {(home || page === "services") && <Treatments {...{ services, selected, copy, ui, home }}
          onRequest={requestVisit} href={servicePath + suffix}
          heading={serviceCopy ?? {
            badge: t.sections.servicesBadge, title: t.sections.servicesTitle,
            description: t.sections.servicesDescription, featuredText: t.sections.activeServiceCardText,
          }} />}
        {(home || page === "about") && <section id="about" className={home ? "clinic-section soft-panel" : "pt-10 pb-16"}>
          <div className={"clinic-wrap grid lg:gap-20 " + (home ? "gap-12 items-center lg:grid-cols-[0.8fr_1.2fr]" : "gap-8 items-start lg:grid-cols-[0.9fr_1.1fr]")}>
            <div className={home ? "" : "lg:sticky lg:top-28"}>
              <ToothPhoto className="portrait-photo">
                <img src={about?.portrait ?? doctorImage} alt={aboutCopy?.portraitAlt ?? doctorName}
                  loading={home ? "lazy" : "eager"} />
              </ToothPhoto>
              {!home && <div className="mt-12 text-center">
                <p className="clinic-label justify-center">{aboutCopy?.dentistRole ?? ui.leadDentist}</p>
                <h3 className="mt-1 text-2xl font-semibold">{doctorName}</h3>
              </div>}
            </div>
            <div>
              <SectionHeading main={!home} badge={aboutCopy?.badge ?? t.sections.aboutBadge} title={home ? doctorName : aboutCopy?.title ?? t.sections.aboutTitle}
                description={aboutCopy?.description ?? t.sections.aboutDescription} />
              {home ? <a className="clinic-secondary mt-7" href={"/about" + suffix}>{aboutCopy?.title ?? t.sections.aboutTitle} <ArrowRight size={17} className="rtl:rotate-180" /></a> : <>
              <p className="clinic-body mt-3">{aboutCopy?.biography ?? t.sections.leadDentistText}</p>
              <dl className="my-6 divide-y divide-[var(--line)]">
                {[
                  [GraduationCap, aboutCopy?.education ?? cardInfo.education, aboutCopy?.educationSource ?? cardInfo.educationSource],
                  [Microscope, aboutCopy?.specializationLabel ?? ui.specialization, aboutCopy?.specialization ?? cardInfo.specialization],
                  [BadgeCheck, aboutCopy?.membershipLabel ?? ui.professionalMembership, aboutCopy?.membership ?? cardInfo.membership],
                  [Building2, aboutCopy?.experienceLabel ?? ui.experience, aboutCopy?.experience ?? cardInfo.experience],
                ].map(([icon, label, text], index) => {
                  const Icon = icon;
                  return (
                    <div key={index} className="relative py-4 ps-9">
                      <dt className="font-semibold"><Icon size={21} className="absolute start-0 top-4.5 text-[var(--accent)]" />{label}</dt>
                      <dd className="clinic-body mt-1">{text}</dd>
                    </div>
                  );
                })}
              </dl>
              <button className="clinic-primary" onClick={() => requestVisit()}><CalendarDays size={17} />{primary}</button>
              </>}
            </div>
          </div>
        </section>}
        {home && hasReviews && (
          <section id="reviews" className="clinic-wrap pt-14 sm:pt-20">
            <SectionHeading badge={t.reviews.badge} title={t.reviews.title} description={t.reviews.description} />
            <GoogleReviews reviews={googleReviews} copy={t.reviews} language={t.meta.code} />
          </section>
        )}
        {["home", "about", "gallery"].includes(page) && <Gallery content={galleryData} language={language}
          copy={copy} ui={ui} href={"/gallery" + suffix} page={page} />}
        {(home || page === "about") && <section id="approach" className={"clinic-wrap clinic-section grid gap-9 " +
          (home ? "home-care lg:grid-cols-[0.9fr_1.1fr] lg:gap-16" : "lg:grid-cols-[0.8fr_1.2fr] lg:gap-20")}>
          <div className={home ? "home-approach" : undefined}>
            <SectionHeading badge={heroCopy?.featuredLabel ?? ui.featuredCare} title={heroCopy?.featuredTitle ?? ui.dentalExperience}
              description={home ? approachSummary(heroCopy, ui) : heroCopy?.featuredText ?? ui.dentalExperienceText} />
            {home ? (
              <div className="approach-actions">
                <a className="clinic-primary" href={whatsappUrl} target="_blank" rel="noreferrer">
                  <WhatsAppIcon className="size-[18px] shrink-0" />{ui.whatsappUs}
                </a>
                <ToothFamily />
              </div>
            ) : <p className="clinic-body mt-3">{ui.welcome}</p>}
          </div>
          <div className={home ? "home-questions" : undefined}>
            {home ? <SectionHeading badge={ui.faq} title={ui.questions} />
              : <h2 className="mb-3 text-2xl font-semibold">{ui.questions}</h2>}
            {ui.faqItems.map(([question, answer], index) => {
              const Icon = [CalendarDays, Stethoscope, Wallet][index];
              return (
                <details key={question} className="group border-b border-[var(--line)]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium">
                    {home && Icon && <Icon className="question-icon" aria-hidden="true" />}
                    {question}
                    {home ? (
                      <span className="question-toggle" aria-hidden="true">
                        <Plus size={20} className="group-open:hidden" />
                        <Minus size={20} className="hidden group-open:block" />
                      </span>
                    ) : <ChevronDown className="shrink-0 group-open:rotate-180" size={18} />}
                  </summary>
                  <p className="clinic-body pb-5">{answer}</p>
                </details>
              );
            })}
          </div>
        </section>}
        {page === "contact" && <section id="contact" ref={contactSection} className="contact-page">
          <svg className="contact-curves" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M0 232C330 242 402 110 690 168S1150 300 1440 36V260H0Z" />
            <path d="M0 248C430 255 500 130 800 193S1250 250 1440 96V260H0Z" />
          </svg>
          <div className="clinic-wrap contact-layout">
            <div className="contact-info">
              <div className="contact-intro" data-reveal>
                <SectionHeading main badge={contactCopy?.badge ?? t.sections.contactBadge}
                  title={contactCopy?.title ?? t.sections.contactTitle} description={contactCopy?.description ?? t.sections.contactDescription} />
                <div className="contact-actions">
                  <a href={phoneUrl} className="clinic-primary">
                    <Phone size={18} aria-hidden="true" />{ui.call} <bdi dir="ltr">{phoneLabel}</bdi>
                  </a>
                  <a href={whatsappUrl} className="clinic-secondary" target="_blank" rel="noreferrer">
                    <WhatsAppIcon className="size-5" />{ui.whatsapp}
                  </a>
                </div>
              </div>
              <dl className="contact-details">
                <div data-reveal>
                  <dt><Clock aria-hidden="true" />{ui.hours}</dt>
                  <dd className="contact-hours"><span>{schedule.days}</span><bdi>{schedule.times}</bdi></dd>
                  <dd>{schedule.closed} ({ui.closed})</dd>
                </div>
                <div data-reveal>
                  <dt><MapPin aria-hidden="true" />{ui.clinicAddress}</dt>
                  <dd>{contactCopy?.address ?? cardInfo.location}</dd>
                </div>
                <div data-reveal>
                  <dt><Mail aria-hidden="true" />{ui.email}</dt>
                  <dd>
                    <a className="contact-email" href={emailUrl}>
                      <bdi dir="ltr">{email}</bdi><ArrowUpRight size={16} className="rtl:-rotate-90" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
            <div className="contact-map" data-reveal>
              <div className="contact-map-header">
                <div>
                  <h2><MapPinned size={21} aria-hidden="true" />{mapTitle}</h2>
                  <p>{mapLabel}</p>
                </div>
                <a className="clinic-link" target="_blank" href={directions} rel="noreferrer">
                  <Navigation size={16} aria-hidden="true" />{ui.directions}
                </a>
              </div>
              {mapNote && <p className="clinic-body" id="map-note">{mapNote}</p>}
              <iframe title={mapTitle} src={mapUrl} aria-describedby={mapNote ? "map-note" : undefined}
                loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          </div>
        </section>}
      </main>
      <footer id="site-footer" className="site-footer">
        {page !== "contact" && (
          <section id="contact" className="footer-visit">
            <div className="clinic-wrap">
              <div className="footer-panel">
                <div className="footer-detail">
                  <span className="highlight-icon"><MapPin size={24} aria-hidden="true" /></span>
                  <div>
                    <h2>{contactCopy?.title ?? t.sections.contactTitle}</h2>
                    <p>{contactCopy?.address ?? cardInfo.location}</p>
                    <a href={"/contact" + suffix} className="clinic-link">{navLinks[4].name}<ArrowRight size={16} className="rtl:rotate-180" /></a>
                  </div>
                </div>
                <div className="footer-detail">
                  <span className="highlight-icon"><Clock size={24} aria-hidden="true" /></span>
                  <div>
                    <h2>{ui.hours}</h2>
                    <p>{schedule.days}<br /><bdi className="font-semibold">{schedule.times}</bdi></p>
                    <p>{schedule.closed} · {ui.closed}</p>
                  </div>
                </div>
                <a className="clinic-primary" target="_blank" href={directions} rel="noreferrer"><Navigation size={17} />{ui.directions}</a>
              </div>
            </div>
          </section>
        )}
        <div className="footer-base">
          <div className="clinic-wrap">
            <div className="footer-columns">
              <div className="footer-brand">
                <a href={"/" + suffix} aria-label={clinicName}><Logo {...logo} /></a>
                {footerText && <p className="clinic-body">{footerText}</p>}
                {!hasReviews && googleReviews?.writeUrl && <WriteGoogleReview href={googleReviews.writeUrl} label={t.reviews.write} />}
              </div>
              <nav aria-labelledby="footer-navigation">
                <h2 id="footer-navigation">{brandingCopy?.navigationHeading ?? ui.navigation}</h2>
                <div className="footer-nav">
                  {navLinks.map(({ id, name, href }) => (
                    <a href={href} key={id} aria-current={id === page && !selected ? "page" : undefined}>{name}</a>
                  ))}
                  {hasReviews && <a href={home ? "#reviews" : "/" + suffix + "#reviews"}>{t.reviews.nav}</a>}
                </div>
              </nav>
              <div>
                <h2>{brandingCopy?.contactHeading ?? ui.contact}</h2>
                <address className="footer-contacts">
                  <a href={phoneUrl}>
                    <span><Phone size={17} aria-hidden="true" /></span>
                    <span>{ui.call}<bdi dir="ltr">{phoneLabel}</bdi></span>
                  </a>
                  <a href={whatsappUrl} target="_blank" rel="noreferrer">
                    <span><WhatsAppIcon className="size-[19px]" /></span>
                    <span>{ui.whatsapp}<bdi dir="ltr">{whatsappLabel}</bdi></span>
                  </a>
                  <a href={emailUrl}>
                    <span><Mail size={17} aria-hidden="true" /></span>
                    <span>{ui.email}<bdi dir="ltr">{email}</bdi></span>
                  </a>
                </address>
              </div>
            </div>
            <div className="footer-legal">
              <p>© {new Date().getFullYear()} {clinicName}. {copyright}</p>
              {footerLinks.map(({ id, url, labels }) => (
                <a key={id} href={navLinks.find((item) => "#" + item.id === url)?.href ?? url} className="inline-flex items-center gap-1 hover:underline"
                  target={url.startsWith("#") ? undefined : "_blank"} rel="noreferrer">
                  {labels[t.meta.code]}{!url.startsWith("#") && <ArrowUpRight size={13} />}
                </a>
              ))}
              <a href="#main" className="clinic-icon" aria-label={ui.backToTop} title={ui.backToTop}><ArrowUp size={19} /></a>
            </div>
          </div>
        </div>
      </footer>
      <div className="clinic-actions sm:hidden">
        <a href={phoneUrl} className="clinic-link"><Phone size={17} />{ui.call}</a>
        <a href={whatsappUrl} target="_blank" rel="noreferrer" className="clinic-link"><WhatsAppIcon className="size-4" />{ui.whatsapp}</a>
        <button className="clinic-primary" onClick={() => requestVisit()}>{ui.request}</button>
      </div>
      {gallery && (
        <Dialog title={ui.gallery} closeLabel={ui.close} onClose={() => setGallery(false)}>
          <img className="max-h-[55dvh] w-full rounded-xl object-contain" src={activeSlide.image} alt={activeSlide.alt || activeSlide.title} />
          <div className="mt-4 flex justify-center">{slideControls}</div>
        </Dialog>
      )}
      {appointment !== null && (
        <VisitRequest ui={ui} services={services} hours={hours} schedule={schedule} initialService={appointment}
          whatsapp={whatsappUrl} phone={phoneUrl} onClose={() => setAppointment(null)} />
      )}
    </div>
  );
}
