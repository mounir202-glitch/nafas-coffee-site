import { useEffect, useRef, useState } from "react";
import { asset } from "../utils/asset";

export default function HeroMedia({ reducedMotion }) {
  const videoRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion) return;
    video.muted = true;
    const play = () => video.play().catch(() => {});
    play();
    video.addEventListener("canplay", play);
    return () => video.removeEventListener("canplay", play);
  }, [reducedMotion]);

  return (
    <div className="absolute inset-0 -z-20 overflow-hidden bg-[linear-gradient(145deg,#F6F0E6,#EADFCF)]">
      {!failed ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={asset("/images/hero-poster.webp")}
          onError={() => setFailed(true)}
        >
          <source src={asset("/images/hero.mp4")} type="video/mp4" />
        </video>
      ) : (
        <img
          src={asset("/images/hero-poster.webp")}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-espresso/28" />
      <div className="absolute inset-0 bg-gradient-to-b from-espresso/20 via-transparent to-cream/90" />
    </div>
  );
}