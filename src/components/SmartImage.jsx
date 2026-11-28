import { useState } from "react";
import { imageByKey } from "../data/images";
import { asset } from "../utils/asset";

export default function SmartImage({
  slot,
  alt,
  className = "",
  eager = false,
  fit = "cover",
  sizes = "100vw",
}) {
  const info = imageByKey[slot] || { file: `${slot}.webp`, ratio: "1/1", width: 1000 };
  const base = info.file.replace(/\.(webp|jpg|png)$/i, "");
  const candidates = [
    asset(`/images/${base}.webp`),
    asset(`/images/${base}.jpg`),
    asset(`/images/${base}.png`),
  ];
  const [idx, setIdx] = useState(0);
  const [failed, setFailed] = useState(false);
  const ratio = info.ratio || "1/1";
  const showMeta = import.meta.env.DEV;

  return (
    <div
      className={`relative overflow-hidden bg-oat ${className}`}
      style={{ aspectRatio: ratio.replace("/", " / ") }}
    >
      {!failed ? (
        <img
          src={candidates[idx]}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={eager ? "high" : "auto"}
          sizes={sizes}
          onError={() => {
            if (idx < candidates.length - 1) setIdx(idx + 1);
            else setFailed(true);
          }}
          className="h-full w-full"
          style={{ objectFit: fit }}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(145deg,#F6F0E6,#EADFCF)] p-4 text-espresso/70">
          <div className="flex flex-col items-center gap-3 text-center">
            <svg width="52" height="52" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <circle cx="32" cy="32" r="18" stroke="#C9B398" strokeWidth="1.5" />
              <circle cx="32" cy="32" r="10" stroke="#5B3F2C" strokeWidth="1.2" opacity="0.7" />
            </svg>
            <span className="text-xs tracking-[0.18em] uppercase">Nafas</span>
            {showMeta && (
              <span
                dir="ltr"
                className="max-w-full break-all rounded border border-latte/60 bg-cream/80 px-2 py-1 font-mono text-[11px] leading-4 text-espresso/80"
              >
                {info.file} · {ratio} · {info.width}px
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}