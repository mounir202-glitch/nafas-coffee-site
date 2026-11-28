import { useEffect, useRef, useState } from "react";

export default function SectionVideo({
  src = "/images/video-menu.mp4",
  poster = "/images/video-menu-poster.webp",
  className = "",
  aspect = "16 / 9",
  rounded = "rounded-[1.25rem]",
}) {
  const videoRef = useRef(null);
  const wrapRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const wrap = wrapRef.current;
    if (!video || !wrap) return;

    video.muted = true;
    const play = () => video.play().catch(() => {});
    play();
    video.addEventListener("canplay", play);

    if (typeof IntersectionObserver === "undefined") {
      return () => video.removeEventListener("canplay", play);
    }

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) play();
        else video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(wrap);

    return () => {
      video.removeEventListener("canplay", play);
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className={`relative overflow-hidden bg-oat ${rounded} ${className}`}
      style={{ aspectRatio: aspect }}
    >
      {!failed ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={poster}
          onError={() => setFailed(true)}
        >
          <source src={src} type="video/mp4" />
        </video>
      ) : (
        <img
          src={poster}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}