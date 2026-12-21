/**
 * Official Relax Baitullah brandmark (mihrab symbol), rendered from the single-colour
 * master as a mask so it can take any official palette colour via a `bg-*` class.
 * The artwork itself is never redrawn or reshaped.
 */
export default function Mark({ className = "", label }: { className?: string; label?: string }) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`block aspect-[360/358] select-none ${className}`}
      style={{
        WebkitMaskImage: "url(/brand/mark.png)",
        maskImage: "url(/brand/mark.png)",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
  );
}
