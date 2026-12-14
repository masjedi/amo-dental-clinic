import ToothClip from "./ToothClip";

export default function ToothPhoto({ className, children }) {
  return (
    <div className={"tooth-photo " + className}>
      <ToothClip fitPhoto>
        <div className="tooth-photo-surface">{children}</div>
      </ToothClip>
    </div>
  );
}
