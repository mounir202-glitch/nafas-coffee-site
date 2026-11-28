export default function Logo({ className = "", dark = false }) {
  const color = dark ? "#F6F0E6" : "#2B1F18";
  const accent = dark ? "#C9B398" : "#5B3F2C";
  return (
    <div className={`inline-flex items-center gap-3 ${className}`} aria-label="Nafas">
      <svg width="34" height="34" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="20" stroke={accent} strokeWidth="2" />
        <circle cx="32" cy="32" r="11" stroke={color} strokeWidth="1.2" opacity="0.7" />
      </svg>
      <div className="leading-none">
        <div className="font-display text-[1.7rem] tracking-[0.01em]" style={{ color }}>
          nafas
        </div>
        <div className="mt-1 text-[0.72rem] tracking-[0.24em] opacity-80" style={{ color }} lang="ar" dir="rtl">
          نفس
        </div>
      </div>
    </div>
  );
}
