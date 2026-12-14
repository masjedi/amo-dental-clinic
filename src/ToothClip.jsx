import { useId } from "react";

// The service cards and photo frames share the enamel artwork's 488 × 488 canvas.
const silhouette = `
  M243 55
  C213 55 180 27 144 27 C83 27 38 76 38 144
  C38 211 67 247 78 300 C86 338 86 363 97 397
  C109 436 135 463 158 463 C197 463 197 383 243 383
  C284 383 285 464 324 464 C354 464 379 421 390 380
  C400 344 397 310 417 263 C434 223 449 190 449 145
  C449 78 409 27 345 27 C300 27 274 55 243 55 Z`;

export default function ToothClip({ fitPhoto = false, children }) {
  const id = useId();
  // Fit photos to the edge of the tooth without cropping them to the artwork's outer padding.
  const transform = fitPhoto
    ? `scale(${1 / 411} ${1 / 437}) translate(-38 -27)`
    : `scale(${1 / 488})`;
  return (
    <div className="tooth-shell" style={{ "--tooth-clip": "url(#" + id + ")" }}>
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={id} clipPathUnits="objectBoundingBox">
            <path transform={transform} d={silhouette} />
          </clipPath>
        </defs>
      </svg>
      {children}
    </div>
  );
}
