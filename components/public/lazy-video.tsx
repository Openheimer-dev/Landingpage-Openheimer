"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

export function LazyProjectVideo({
  src,
  poster,
  label,
  playLabel,
}: {
  src: string;
  poster: string;
  label: string;
  playLabel: string;
}) {
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!started || failed) return;
    const video = videoRef.current;
    if (!video) return;
    video.load();
    const playPromise = video.play();
    if (playPromise) playPromise.catch(() => {});
  }, [started, failed]);

  return (
    <div className={`oh-video ${started ? "is-started" : ""}`}>
      {!started && (
        <>
          <Image
            src={poster}
            alt=""
            width={1440}
            height={900}
            className="oh-video-poster"
            loading="lazy"
            sizes="(max-width: 1023px) 100vw, 58vw"
          />
          <button
            type="button"
            className="oh-video-play"
            onClick={() => setStarted(true)}
            aria-label={playLabel}
          >
            <span>
              <Play size={22} fill="currentColor" aria-hidden="true" />
            </span>
            {playLabel}
          </button>
        </>
      )}
      <video
        ref={videoRef}
        className="oh-video-el"
        poster={poster}
        preload="none"
        muted
        loop
        playsInline
        controls={started && !failed}
        src={started && !failed ? src : undefined}
        aria-label={label}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
