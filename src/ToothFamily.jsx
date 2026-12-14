import ToothPhoto from "./ToothPhoto";

function Smile({ small = false }) {
  return (
    <svg className="tooth-smile" viewBox="0 0 100 106" fill="currentColor">
      <g fill="var(--mint)" opacity=".65">
        <ellipse cx="23" cy="48" rx="6" ry="3" />
        <ellipse cx="77" cy="48" rx="6" ry="3" />
      </g>
      {small ? (
        <>
          <ellipse cx="32" cy="41" rx="3.5" ry="4.7" />
          <ellipse cx="68" cy="41" rx="3.5" ry="4.7" />
        </>
      ) : (
        <path d="M26 42q5-9 11 0m26 0q5-9 11 0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      )}
      <path d="M41 49q9 11 18 0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export default function ToothFamily() {
  return (
    <div className="tooth-family" aria-hidden="true">
      <svg className="family-glints" viewBox="0 0 240 180" fill="currentColor">
        <path d="M40 14Q41 29 54 30Q41 31 40 46Q39 31 26 30Q39 29 40 14Z" />
        <path d="M17 45Q18 53 25 54Q18 55 17 63Q16 55 9 54Q16 53 17 45Z" />
        <path d="M223 21Q224 33 234 34Q224 35 223 47Q222 35 212 34Q222 33 223 21Z" />
      </svg>
      <ToothPhoto className="family-parent"><Smile /></ToothPhoto>
      <ToothPhoto className="family-child"><Smile small /></ToothPhoto>
    </div>
  );
}
