"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    src: "/images/slide-1.webp",
    alt: "Apne business ko apni professional website ke saath 24/7 online banayein",
    label: "24/7 online business banner",
  },
  {
    src: "/images/slide-2.webp",
    alt: "Meesho, Amazon aur Flipkart par online selling aur marketplace growth services by Aflatus",
    label: "Online selling and marketplace growth",
  },
  {
    src: "/images/slide-3.png",
    alt: "Rajasthan e-Mitra ki sabhi online citizen services by Aflatus",
    label: "e-Mitra services poster",
  },
  {
    src: "/images/slide-4.webp",
    alt: "Digital marketing and marketplace growth services by Aflatus",
    label: "Digital growth banner",
  },
];

export default function HomeHeroCarousel() {
  const [current, setCurrent] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const suppressClick = useRef(false);

  const showPrevious = () => {
    setCurrent((slide) => (slide - 1 + slides.length) % slides.length);
  };

  const showNext = () => {
    setCurrent((slide) => (slide + 1) % slides.length);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) {
      touchStartX.current = null;
      return;
    }

    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;

    const touchEndX = event.changedTouches[0]?.clientX;
    const distance = touchEndX === undefined ? 0 : touchEndX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(distance) < 50) return;

    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 500);

    if (distance < 0) showNext();
    else showPrevious();
  };

  return (
    <section aria-label="Website design promotions" className="w-full bg-white">
      <div
        className="relative aspect-[16/9] w-full touch-pan-y overflow-hidden bg-slate-100"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.src}
            aria-hidden={current !== index}
            className={`absolute inset-0 transition-opacity duration-500 ease-in-out motion-reduce:transition-none ${
              current === index ? "z-10 opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              priority={index === 0}
              sizes="100vw"
              className="object-contain"
            />
            <a
              href="https://wa.me/919782147688"
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={current === index ? 0 : -1}
              aria-label={`Contact us about ${slide.label} on WhatsApp`}
              onClick={(event) => {
                if (suppressClick.current) event.preventDefault();
              }}
              className="absolute inset-0"
            />
          </div>
        ))}

        <button
          type="button"
          onClick={showPrevious}
          aria-label="Previous banner"
          className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/60 text-white shadow-lg backdrop-blur transition hover:bg-slate-950/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-5 sm:h-12 sm:w-12"
        >
          <ChevronLeft aria-hidden="true" className="h-6 w-6" />
        </button>
        <button
          type="button"
          onClick={showNext}
          aria-label="Next banner"
          className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/60 text-white shadow-lg backdrop-blur transition hover:bg-slate-950/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-5 sm:h-12 sm:w-12"
        >
          <ChevronRight aria-hidden="true" className="h-6 w-6" />
        </button>
      </div>

      <div aria-label="Choose a banner" className="flex h-10 items-center justify-center gap-2">
        {slides.map((slide, index) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => setCurrent(index)}
            aria-label={`Show ${slide.label}`}
            aria-current={current === index ? "true" : undefined}
            className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              current === index ? "w-7 bg-blue-800" : "w-2.5 bg-slate-300 hover:bg-slate-500"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
