"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { LAYOUTS } from "@/lib/layouts";
import { Camera, ChevronLeft, ChevronRight } from "lucide-react";


export default function LayoutsPage() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 140; // Adjusted for even smaller cards
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="min-h-screen bg-deep-wine text-champagne font-body flex flex-col relative overflow-hidden selection:bg-burgundy/30">
      {/* Subtle Radial Gradient background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(117,22,45,0.1)_0%,_transparent_60%)] pointer-events-none" />

      <main className="flex-1 flex flex-col items-center pt-32 px-6">

        <div className="w-full max-w-4xl flex flex-col items-center">
          {/* Header */}
          <header className="mb-20 text-center z-10">
            <h1 className="text-3xl md:text-[36px] font-runethia mb-1 lowercase tracking-tight text-sand leading-tight">Choose your layout</h1>
            <p className="text-sand/40 italic font-light text-[10px] tracking-widest">
              Select from our collection of photo booth layouts
            </p>
          </header>

          {/* Carousel Section */}
          <div className="relative flex items-center justify-center w-full">
            {/* Navigation Arrows */}
            <button
              onClick={() => scroll("left")}
              className="absolute -left-12 top-[40%] w-10 h-10 rounded-full border border-champagne/5 flex items-center justify-center bg-deep-wine/50 hover:bg-burgundy/30 transition-all shadow-xl active:scale-95 group/btn"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-5 h-5 text-champagne/20 group-hover/btn:text-champagne/40 transition-colors" />
            </button>

            {/* Scrollable Layouts Container */}
            <div
              ref={scrollContainerRef}
              className="flex gap-10 overflow-x-auto scrollbar-hide snap-x snap-mandatory py-4 px-2"
              style={{
                msOverflowStyle: 'none',
                scrollbarWidth: 'none',
                WebkitOverflowScrolling: 'touch',
                maxWidth: '100%'
              }}
            >
              {LAYOUTS.map((layout) => (
                <div key={layout.id} className="flex-shrink-0 snap-center group" style={{ width: layout.columns && layout.columns > 1 ? '160px' : '96px' }}>
                  <Link href={`/booth/${layout.id}`} className="block">
                    {/* Compact Dynamic Layout Card */}
                    <div
                      className="relative bg-beige p-1 shadow-[0_10px_30px_rgba(0,0,0,0.4)] transition-all duration-700 group-hover:-translate-y-4 group-hover:shadow-[0_20px_40px_rgba(0,0,0,0.5)] border-[0.5px] border-champagne/5 overflow-hidden"
                      style={{
                        aspectRatio: layout.aspectRatio,
                      }}
                    >
                      {/* Pink Tag */}
                      {layout.tag && (
                        <div className="absolute -top-2 -right-2 z-20">
                          <span className="bg-[#FF0075] text-white text-[6.5px] font-bold px-2 py-0.5 rounded-full shadow-lg whitespace-nowrap tracking-wider uppercase opacity-90 group-hover:opacity-100 transition-opacity">
                            {layout.tag}
                          </span>
                        </div>
                      )}

                      <div
                        className="grid h-full bg-white border-[0.5px] border-deep-wine/5 p-0.5 gap-0.5"
                        style={{
                          gridTemplateColumns: `repeat(${layout.columns || 1}, 1fr)`,
                        }}
                      >
                        {Array.from({ length: layout.poses }).map((_, i) => (
                          <div key={i} className="bg-taupe/10 relative overflow-hidden flex items-center justify-center grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700">
                            <Camera className="w-3 h-3 text-taupe/20 group-hover:text-burgundy/10 transition-colors" />
                          </div>
                        ))}
                      </div>

                      {/* Logo at bottom overlay if needed, or separate footer */}
                    </div>

                    {/* Metadata Details */}
                    <div className="mt-6 text-center transition-all duration-500 group-hover:translate-y-2">
                      <h3 className="font-bold text-champagne/80 [font-size:9px] uppercase tracking-[0.1em] mb-1.5 transition-colors group-hover:text-sand">
                        {layout.name}
                      </h3>
                      <div className="space-y-0.5">
                        <div className="[font-size:7.5px] text-sand/30 font-medium tracking-wide lowercase">
                          {layout.size}
                        </div>
                        <div className="[font-size:7px] text-sand/10 font-light lowercase transition-opacity group-hover:opacity-60">
                          ({layout.poses} pose)
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>

              ))}
            </div>

            <button
              onClick={() => scroll("right")}
              className="absolute -right-12 top-[40%] w-10 h-10 rounded-full border border-champagne/5 flex items-center justify-center bg-deep-wine/50 hover:bg-burgundy/30 transition-all shadow-xl active:scale-95 group/btn"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-5 h-5 text-[#FF0075]/40 group-hover/btn:text-[#FF0075]/80 transition-colors" />
            </button>
          </div>
        </div>
      </main>

      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}




