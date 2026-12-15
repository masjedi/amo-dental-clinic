import { ArrowRight, BadgeCheck, Building2, CalendarDays, GraduationCap, Microscope } from "lucide-react";
import { Heading } from "./PageElements";
import ToothPhoto from "./ToothPhoto";
import "./AboutProfile.css";

function ProfileWaves() {
  return (
    <svg className="profile-waves" viewBox="0 0 1440 440" preserveAspectRatio="none"
      aria-hidden="true" focusable="false">
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={`M0 ${370 + i * 8} C520 ${505 - i * 5} 660 ${245 + i * 15} 990 ${290 + i * 6} S1310 ${194 + i * 6} 1460 ${10 + i * 12}`} />
      ))}
    </svg>
  );
}

export default function AboutProfile({ copy, translations, doctorName, portrait, primary, onRequest, servicesHref }) {
  const { ui, sections, cardInfo, meta } = translations;
  const title = (copy?.title ?? sections.aboutTitle).trim();
  const split = meta.dir === "ltr" ? title.lastIndexOf(" ") : -1;
  const credentials = [
    [GraduationCap, copy?.education ?? cardInfo.education, copy?.educationSource ?? cardInfo.educationSource],
    [Microscope, copy?.specializationLabel ?? ui.specialization, copy?.specialization ?? cardInfo.specialization],
    [BadgeCheck, copy?.membershipLabel ?? ui.professionalMembership, copy?.membership ?? cardInfo.membership],
    [Building2, copy?.experienceLabel ?? ui.experience, copy?.experience ?? cardInfo.experience],
  ];

  return (
    <section id="about" className="about-profile">
      <div className="profile-hero">
        <ProfileWaves />
        <div className="clinic-wrap profile-layout">
          <Heading main badge={copy?.badge ?? sections.aboutBadge}
            title={split < 0 ? title : <>{title.slice(0, split)} <em>{title.slice(split + 1)}</em></>} />
          <figure className="profile-portrait">
            <ToothPhoto className="portrait-photo">
              <img src={portrait} alt={copy?.portraitAlt ?? doctorName} fetchPriority="high" />
            </ToothPhoto>
            <figcaption>
              <span>{copy?.dentistRole ?? ui.leadDentist}</span>
              <strong>{doctorName}</strong>
            </figcaption>
          </figure>
          <div className="profile-intro">
            <p>{copy?.description ?? sections.aboutDescription}</p>
            <p className="clinic-body">{copy?.biography ?? sections.leadDentistText}</p>
            <div className="profile-actions">
              <button className="clinic-primary" onClick={onRequest}>
                <CalendarDays size={18} aria-hidden="true" />{primary}
              </button>
              {servicesHref && <a className="clinic-link" href={servicesHref}>
                {ui.showAll}<ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
              </a>}
            </div>
          </div>
        </div>
      </div>
      <div className="profile-credentials">
        <dl className="clinic-wrap">
          {credentials.map(([Icon, label, detail]) => (
            <div key={Icon.displayName}>
              <dt><Icon size={28} strokeWidth={1.6} aria-hidden="true" />{label}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
