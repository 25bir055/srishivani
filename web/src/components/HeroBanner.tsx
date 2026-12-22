'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface BannerSlide {
  id: number;
  title: string;
  subtitle: string;
  buttonText: string;
  link: string;
  bgGradient: string;
}

const SLIDES: BannerSlide[] = [
  {
    id: 1,
    title: 'Pure Kanchipuram Zari Silk',
    subtitle: 'Handcrafted mulberry silk sarees with rich golden zari borders.',
    buttonText: 'SHOP SAREES',
    link: '/shop?category=sarees',
    bgGradient: 'from-[#54283B] via-[#6d304b] to-[#3a1928]'
  },
  {
    id: 2,
    title: 'Royal Wedding & Bridal Collection',
    subtitle: 'Exquisite bridal sarees for timeless wedding elegance.',
    buttonText: 'EXPLORE WEDDING',
    link: '/shop?q=wedding',
    bgGradient: 'from-[#8a4a62] via-[#54283B] to-[#252525]'
  },
  {
    id: 3,
    title: 'Designer Sudithar & Kids Wear',
    subtitle: 'Contemporary salwar suits and festive traditional outfits.',
    buttonText: 'DISCOVER ALL',
    link: '/shop',
    bgGradient: 'from-[#3d3436] via-[#54283B] to-[#8a4a62]'
  }
];

export default function HeroBanner() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent(prev => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[current];

  return (
    <section className={`relative overflow-hidden bg-gradient-to-r ${slide.bgGradient} text-ivory transition-all duration-700`}>
      <div className="mx-auto grid max-w-[1320px] items-center gap-8 px-4 py-12 md:min-h-[500px] md:grid-cols-[1.1fr_0.9fr] md:gap-10 md:px-6">
        <div>
          <span className="inline-block bg-gold/20 text-gold text-xs font-semibold px-3 py-1 rounded-full mb-3 tracking-wider">
            SHIVANI SILKS EXCLUSIVE
          </span>
          <h1 className="mb-4 text-4xl text-white font-serif md:text-6xl lg:text-7xl leading-tight">
            {slide.title}
          </h1>
          <p className="mb-8 max-w-[480px] text-base text-[#E9DCCB] md:text-lg">
            {slide.subtitle}
          </p>
          <Link
            href={slide.link}
            className="inline-block bg-gold px-8 py-3.5 text-xs font-semibold tracking-widest text-charcoal hover:bg-[#e6bb82] transition-colors rounded-sm shadow-md"
          >
            {slide.buttonText}
          </Link>
        </div>

        {/* Decorative Art Motif */}
        <div aria-hidden="true" className="relative my-4 h-[260px] md:h-[420px] flex items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-tr from-gold/20 to-transparent rounded-full blur-2xl opacity-40"></div>
          <div className="relative z-10 w-full h-full border border-gold/30 rounded-2xl p-6 flex flex-col justify-center items-center text-center bg-black/20 backdrop-blur-sm">
            <span className="font-serif text-3xl md:text-4xl text-gold mb-2">SHIVANI SILKS</span>
            <p className="text-xs tracking-widest text-stone-300 uppercase">Elegance in Every Thread</p>
          </div>
        </div>
      </div>

      {/* Manual Slide Controls */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2 z-20">
        {SLIDES.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => setCurrent(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-2.5 rounded-full transition-all ${idx === current ? 'w-8 bg-gold' : 'w-2.5 bg-white/40'}`}
          />
        ))}
      </div>
    </section>
  );
}
