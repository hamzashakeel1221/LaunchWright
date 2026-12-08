/** WebDoorstep mark: an open door on a doorstep line. Flat, two colours. */
export function LogoMark({ className = "h-9 w-9", dark = false }: { className?: string; dark?: boolean }) {
  const bg = dark ? "#F4F0E8" : "#141312";
  const fg = dark ? "#141312" : "#F4F0E8";
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill={bg} />
      <rect x="20" y="13" width="24" height="34" rx="1.5" fill="#FF4D1A" />
      <path d="M20 13.5 32 18v32L20 47z" fill={fg} />
      <circle cx="28.5" cy="33" r="1.7" fill="#FF4D1A" />
      <path d="M13 52.5h38" stroke={fg} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span
      className={`flex items-center gap-2.5 font-grotesk text-[1.28rem] font-bold tracking-[-0.04em] ${light ? "text-paper" : "text-coal"}`}
    >
      <LogoMark dark={light} />
      <span>WebDoorstep</span>
    </span>
  );
}
