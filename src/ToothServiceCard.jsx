import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import ToothClip from "./ToothClip";
import "./ToothServiceCard.css";

function ToothMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 5C8 1 2 4 2 9c0 4 4 9 6 12 1 1 2-6 4-6s3 7 4 6c2-3 6-8 6-12 0-5-6-8-10-4Z" />
    </svg>
  );
}

function titleCase(text) {
  return text.replace(/\b[a-z][a-z']*\b/g, (word, offset) => {
    if (offset && ["of", "and", "with", "for", "in", "a", "to", "the"].includes(word)) return word;
    return word[0].toUpperCase() + word.slice(1);
  });
}

export default function ToothServiceCard({ title, category, icon, href, actionLabel }) {
  const Icon = icon;
  const tiltFrame = useRef(null);
  const size = title.length > 60 ? "long" : title.length > 42 ? "medium" : "short";

  function tilt({ currentTarget, pointerType, clientX, clientY }) {
    if (pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    cancelAnimationFrame(tiltFrame.current);
    tiltFrame.current = requestAnimationFrame(() => {
      // Measure the stationary wrapper so the rotation cannot feed back into the cursor position.
      const bounds = currentTarget.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const x = (clientX - bounds.left) / bounds.width - 0.5;
      const y = (clientY - bounds.top) / bounds.height - 0.5;
      currentTarget.style.setProperty("--tilt-x", -y * 16 + "deg");
      currentTarget.style.setProperty("--tilt-y", x * 16 + "deg");
    });
  }

  function resetTilt({ currentTarget }) {
    cancelAnimationFrame(tiltFrame.current);
    currentTarget.style.removeProperty("--tilt-x");
    currentTarget.style.removeProperty("--tilt-y");
  }

  return (
    <div className="tooth-card" onPointerMove={tilt} onPointerLeave={resetTilt} onPointerCancel={resetTilt}>
      <ToothClip>
        <a href={href} title={title} className="treatment-card">
          <span className="tooth-icon" aria-hidden="true">
            <Icon strokeWidth={1.55} />
          </span>
          <span className="tooth-category"><ToothMark /><span>{category}</span></span>
          <div className="tooth-heading">
            <h3 data-size={size}>{titleCase(title)}</h3>
          </div>
          <span className="tooth-divider" aria-hidden="true" />
          <span className="tooth-arrow">
            <ArrowRight strokeWidth={2.35} aria-hidden="true" />
            <span className="sr-only">{actionLabel}</span>
          </span>
        </a>
      </ToothClip>
    </div>
  );
}

// The general-care illustration stays sharp at every card size.
export function DentalChair() {
  return (
    <svg viewBox="0 0 132 102" fill="none" stroke="currentColor" strokeWidth="2.6"
      strokeLinecap="round" strokeLinejoin="round" className="dental-chair">
      <path d="M91 73V20Q91 15 86 13L67 3Q59 0 59 7v6M65 48h15a2 2 0 0 1 0 4H65a2 2 0 0 1 0-4Z" />
      <path d="M45 17q7-9 16-3t5 11Z" fill="white" />
      <path d="M48 19q-2 5 3 5t3-3m3 1q-2 5 3 5t3-3" strokeWidth="2" />
      <rect x="99" y="22" width="31" height="24" rx="3" fill="white" />
      <path d="M114 29c-4-3-8 0-7 4l4 8c2 1 1-6 3-6s2 7 4 6l3-8c1-4-2-7-7-4Z" strokeWidth="2" />
      <path d="M99 57h6m6 0h17m-16-2 3 5 3-5m1 0 3 5 3-5m0 0 3 5 3-5" strokeWidth="1.8" />
      <path d="M115 61v23a3 3 0 0 0 6 0V63m1 0v21a3 3 0 0 0 6 0V61" strokeWidth="1.8" />
      <path d="M42 81h22v12H42z" fill="currentColor" />
      <path d="M32 99h51M39 96h30" />
      <g fill="currentColor" stroke="white" strokeWidth="1.5">
        <rect x="0" y="35" width="12" height="19" rx="6" transform="rotate(-43 0 35)" />
        <path d="M9 39q-4-5 2-5l10 9-5 6Z" />
        <path d="M14 44q4-4 8 1l18 23q3 5-1 8t-8-1L13 53q-4-5 1-9Z" />
        <path d="M39 68l30-4q9-1 14 3l18 11q8 5 3 10-3 4-10 0L75 77l-32 5q-8 1-9-5t5-9Z" />
      </g>
      <path d="M40 77q-1-4 4-5l27-4q5-1 10 2l18 11M17 45l18 22" stroke="white" strokeWidth="2" />
    </svg>
  );
}
