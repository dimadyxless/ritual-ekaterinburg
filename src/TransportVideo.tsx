import { useEffect, useRef } from 'react';

export default function TransportVideo() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const media = video.current;
    if (!media) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const start = () => {
      if (preference.matches) {
        media.pause();
        media.removeAttribute('src');
        media.load();
      } else {
        media.src = './images/transport-mercedes.mp4';
        media.playbackRate = 1.2;
        media.play().catch(() => { /* Keep the poster if autoplay is unavailable. */ });
      }
    };
    start();
    preference.addEventListener('change', start);
    return () => { media.pause(); preference.removeEventListener('change', start); };
  }, []);
  return <video ref={video} className="transport-photo transport-video" muted playsInline preload="none" poster="./images/transport-mercedes-poster.webp" width="1200" height="800" aria-label="Mercedes плавно подъезжает к храму" />;
}
